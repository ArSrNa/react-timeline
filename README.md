# react-timeline

一根时间线 —— 主推 **TraceWaterfall** 瀑布时间线：多轨、多片段、时间码、固定播放头、首行跟随。

![badge](https://cnb.cool/arsrna/os/react-timeline/-/badge/git/latest/testing/unit/coverage-pr)
![badge](https://cnb.cool/arsrna/os/react-timeline/-/badge/git/latest/testing/unit/coverage)
![badge](https://cnb.cool/arsrna/os/react-timeline/-/badge/git/latest/ci/status/push)
![badge](https://cnb.cool/arsrna/os/react-timeline/-/badge/git/latest/ci/status/tag_push)

![TraceWaterfall 演示](https://cnb.cool/arsrna/os/react-timeline/-/git/raw/main/image/trace-demo.png)

> 自 3.0.0 起，旧的 `Timeline`（默认导出）与 `Vertical` 已弃用，仅保留兼容，新项目请使用 `TraceWaterfall`。旧组件说明已移到[最后一章](#弃用的时间线)。

## 安装

```bash
bun i react-av-timeline
# 或者 npm i react-av-timeline
```

CSS 未自动注入，需要手动引入一次：

```jsx
import 'react-av-timeline/dist/index.css';
```

## 快速开始

````jsx
import { TraceWaterfall } from 'react-av-timeline';
import 'react-av-timeline/dist/index.css';

const clips = [
    { id: 'lyric-0', name: '船 摇啊摇', index: 0, start: 10.473, duration: 1.766 },
    { id: 'lyric-1', name: '摇到陌生的远方摇断了船桨', index: 0, start: 12.239, duration: 3.848 },
    { id: 'lyric-2', name: '摇到陌生的远方摇断了船桨', index: 1, start: 16.000, duration: 3.000 }
];

<TraceWaterfall
    clips={clips}
    tracks={[{ index: 0, name: '歌词 1' }, { index: 1, name: '歌词 2' }]}
    currentTime={currentTime}
    onCurrentTimeChange={setCurrentTime}
    formatTime={{ type: 'clock', millisecond: true }}
    fixedPlayhead
    playheadPosition={0.5}
    height={420}
/>
````

片段只有 `start` + `duration`，相同 `index` 即同一轨。`currentTime` 受控，点击标尺会回调 `onCurrentTimeChange`。

![TraceWaterfall 多轨效果](https://cnb.cool/arsrna/os/react-timeline/-/git/raw/main/image/trace-lanes.png)

## 布局：多轨与平铺

`layout` 默认为 `lanes`（按 `index` 分轨，重叠片段后绘制者在上层）；设为 `sequence` 时按 `start` 升序平铺，每个片段独占一行，这是首行跟随的前置布局。

![多轨布局 lanes](https://cnb.cool/arsrna/os/react-timeline/-/git/raw/main/image/trace-lanes.png)

````jsx
// 多轨（默认）：相同 index 同一行
<TraceWaterfall clips={clips} tracks={tracks} layout="lanes" />

// 平铺：按时间一行一个片段
<TraceWaterfall clips={clips} tracks={tracks} layout="sequence" />
````

![平铺 + 首行跟随](https://cnb.cool/arsrna/os/react-timeline/-/git/raw/main/image/trace-sequence-follow.png)

## 视口跟随

- **固定播放头** `fixedPlayhead`：横向滚动由 `currentTime` 驱动，游标始终停在 `playheadPosition`（0–1，默认 0.5）；视图前后补留白，起点到终点都不贴边。
- **首行跟随** `followMode`：`scroll` 上滚或 `hide` 直接消失，当前仍在时长内的第一行贴顶；`keepRowsAbove` 控制目标行上方保留几行。非 `off` 时强制使用 `sequence` 平铺。
- **播放锁定** `playing`：播放中且开启固定播放头或首行跟随时，纵向滚动被锁住，暂停后恢复自由滚动。不传默认不播放。

![首行跟随 scroll](https://cnb.cool/arsrna/os/react-timeline/-/git/raw/main/image/trace-follow-scroll.png)

## 参数速览

![TraceWaterfall 参数示意](https://cnb.cool/arsrna/os/react-timeline/-/git/raw/main/image/trace-params.png)

### 数据结构

````typescript
interface TimelineClip {
    id: string
    name?: string          // 行标签与搜索文案，缺省用 id
    index: number          // 轨道号，相同 index 即同一轨
    start: number
    duration: number       // 唯一结束依据
    label?: ReactNode      // 条形内自定义内容，缺省用 name
    color?: string
    style?: CSSProperties
    height?: number        // 条形高度，不超过行高减上下留白
    meta?: Record<string, unknown>
}

interface TimelineTrack {
    index: number
    name?: string
    height?: number        // 行高，缺省用 rowHeight 或 --wf-row-h
}
````

- `clipEnd = start + max(duration, 0)`；`duration <= 0` 视为点片段（2px，仅在 `start` 命中）。
- `unit`（`'s' | 'ms'`，默认 `'s'`）只影响显示，内部时间始终是纯数值。

### 组件参数

````typescript
interface TraceWaterfallProps {
    clips: TimelineClip[]
    tracks?: { index: number, name?: string, height?: number }[]
    layout?: 'lanes' | 'sequence'          // 默认 lanes

    unit?: 'ms' | 's'
    viewStart?: number
    viewDuration?: number
    currentTime?: number
    onCurrentTimeChange?: (time: number) => void
    formatTime?: TimeFormat | ((value: number) => string)
    formatDuration?: (value: number) => string

    fixedPlayhead?: boolean                // 默认 false
    playheadPosition?: number              // 0–1，默认 0.5
    playing?: boolean                      // 默认 false
    followMode?: 'off' | 'scroll' | 'hide' // 默认 off
    keepRowsAbove?: number                 // 默认 0
    zoom?: number                          // 受控
    defaultZoom?: number                   // 默认 1
    onZoomChange?: (zoom: number) => void

    labelWidth?: number                    // 默认 220
    resizableLabel?: boolean               // 默认 true
    minLabelWidth?: number                 // 默认 120
    maxLabelWidth?: number                 // 默认 480
    onLabelWidthChange?: (width: number) => void
    rowHeight?: number                     // 默认行高，缺省由 --wf-row-h 决定
    rowGap?: number                        // 行间距，默认 0
    height?: CSSProperties['height']       // 默认 360
    minTickGap?: number                    // 默认 64
    showTime?: boolean                     // 默认 true
    showDetail?: boolean                   // 默认 true
    showSearch?: boolean                   // 默认 true
    showZoom?: boolean                     // 默认 true
    emptyText?: string                     // 默认「暂无时间线数据」
    labels?: Partial<TimelineLabels>
    onClipClick?: (clip: TimelineClip) => void
    className?: string
    style?: CSSProperties
}
````

- `viewStart` / `viewDuration` 定义可 seek 的视图范围；晚于 `viewEnd` 的片段仍会渲染但被压暗，`currentTime` 不会越过 `viewEnd`。
- `zoom` 受控、`defaultZoom` 非受控；内置缩放档位 `[0.5, 1, 1.5, 2, 4, 8, 16]`。`showSearch` / `showZoom` 可关闭内置控件。
- 左侧标签列默认 `220px`，`resizableLabel`（默认 `true`）开启拖拽把手，范围由 `minLabelWidth` / `maxLabelWidth` 限制，拖动时回调 `onLabelWidthChange`。
- 标签高度即行高：由 `rowHeight` 定义默认值，`TimelineTrack.height` 可按轨覆盖；`TimelineClip.height` 只控制条形高度（不超过行高减留白），不改变行高。行间距用 `rowGap`。
- 条形高度跟随行高自适应，留白由 `--wf-bar-inset`（默认 `7px`）控制；`formatTime={{ type: 'number' }}` 使用固定 3 位小数（如 `1.500`）。
- 文案通过 `labels` 覆盖：`search` / `noMatch` / `empty` / `current` / `total` / `track` / `start` / `end` / `duration` / `close` / `zoom` / `resize` / `lanesColumn` / `sequenceColumn`。颜色通过 CSS 变量 `--wf-*` 覆盖。

### 时间格式

````typescript
type TimeFormat =
    | { type: 'number' }
    | { type: 'clock', millisecond?: boolean, offset?: number }
    | { type: 'smpte', fps: number, offset?: number }
````

- `formatTime` 用于绝对时间（应用 `offset`），`formatDuration` 用于时长（不应用 `offset`）。
- `number` 固定 3 位小数；`clock` 输出 `HH:MM:SS[.mmm]`；`smpte` 输出 `HH:MM:SS:FF`。`formatTime` 也可直接传 `(value) => string`。
- 示例：`unit:'s', fps:25, offset:36000` 时 `0` 显示 `10:00:00:00`；`unit:'ms', clock` 下 `1000` 显示 `00:00:01.000`。

### 纯函数

`getActiveAt`、`getTopActiveAt`、`getClipEnd`、`resolveRange`、`buildRows`、`buildTicks`、`formatTime`、`formatDuration` 均可从包中导入。活跃查询为闭区间（`start <= t <= end`），`getTopActiveAt` 返回每轨最后一个活跃片段，按轨道号升序。

## 片段详情

点击条形或标签名称打开详情浮层（名称、轨道、起点、结束、时长、`meta` JSON）；点击片段**不会**移动播放头。`showDetail={false}` 可关闭；也可通过 `onClipClick` 自行处理。

![片段详情浮层](https://cnb.cool/arsrna/os/react-timeline/-/git/raw/main/image/trace-detail.png)

## 主题与换肤

颜色与尺寸全部走 CSS 变量：

| 变量 | 用途 |
|---|---|
| `--wf-bg` / `--wf-sub` / `--wf-hover` | 背景 / 次级背景 / hover |
| `--wf-border` / `--wf-text` / `--wf-muted` | 边框 / 正文 / 次要文字 |
| `--wf-grid` | 网格与刻度线 |
| `--wf-clip-1` … `--wf-clip-6` | 未指定 `color` 时的片段配色 |
| `--wf-active` / `--wf-cursor` / `--wf-dim` | 活跃描边 / 游标 / 视图外压暗 |
| `--wf-row-h` / `--wf-ruler-h` | 默认行高 / 标尺高 |
| `--wf-bar-inset` | 条形上下留白，默认 `7px` |

内置深色模式（`prefers-color-scheme: dark`）与窄屏适配（≤ 720px）。

## 结合播放器

可以结合 `audio` / `video`，监听 `timeupdate` 实时更新 `currentTime` 实现同步播放，见 [example/App.tsx](example/App.tsx) 或 [visualize-music](https://cnb.cool/arsrna/visualize-music)。

## Demo

点击云原生开发后，运行 `bun dev` 打开页面，可切换布局、视图、缩放、时间格式、播放头位置与首行跟随，并查看歌词 / 歌手两条时间线。

![Demo 控制区与两条时间线](https://cnb.cool/arsrna/os/react-timeline/-/git/raw/main/image/trace-demo.png)

# API

## TraceWaterfall

组件参数与数据结构见上文[参数速览](#参数速览)，完整定义与边界规则见 [docs/trace-waterfall/spec.md](docs/trace-waterfall/spec.md)。

- 受控 `currentTime`；点击标尺触发 `onCurrentTimeChange`，点击片段只打开详情。
- `viewEnd` 右侧的压暗区域不可 seek，游标被钳制到 `viewEnd`。
- `followMode !== 'off'` 时强制 `sequence`，`layout` 被忽略；要回到多轨必须传 `followMode='off'`。
- 重叠规则：仅 `lanes` 有意义，同轨后绘制者覆盖前者；`sequence` 每个片段独立成行，不存在覆盖。

---

# 弃用的时间线

> **已弃用**：以下 `Timeline`（默认导出）与 `Vertical` 自 3.0.0 起不再维护，仅保留兼容。新项目请使用 `TraceWaterfall`，迁移方式见上文。它们的数据仍使用旧的 `items` 结构，`time` 为 `[start, end]` 或单一时间点，结束时间取下一个 item 的起始或 `totalTime`。

## Timeline（水平时间线，已弃用）

首先引入组件：

````jsx
import Timeline from 'react-av-timeline';
import 'react-av-timeline/dist/index.css';
````

````jsx
<Timeline items={[{
        time:1,
        content:'这是第一秒展示的内容',
        style:{
            background: "#EAEAAD"
        }
    },{
        time:69,
        content:'这是第69秒展示的内容'
    }]}
    currentTime={0}
    scale={0.5}
    totalTime={91} />
````

效果如图：

![水平时间线（已弃用）](https://cnb.cool/arsrna/os/react-timeline/-/git/raw/main/image/effect.png)

## Vertical（垂直时间线，已弃用）

适合类似导播台自动化等序列化的场景，将时间线垂直展示。

![垂直时间线（已弃用）](https://cnb.cool/arsrna/os/react-timeline/-/git/raw/main/image/vertical.png)

````jsx
// 注意，引入方式不一样，非 default 导出
import { Vertical } from 'react-av-timeline';
import 'react-av-timeline/dist/index.css'
````

基本参数与普通时间线一致，请参考下方参数。

````jsx
<Vertical height={190} left={20} items={[{
        time:1,
        content:'这是第一秒展示的内容',
        style:{
            background: "#EAEAAD"
        }
    },{
        time:69,
        content:'这是第69秒展示的内容'
    }]} currentTime={currentTime} scale={10} totalTime={100} />
````

### 旧组件参数

````typescript
interface PropsType {
    /** 时间轴数据 */
    items: itemsType[],
    /** 每个时间块的统一样式 */
    itemStyle?: CSSProperties,
    /** 当前播放/指示的时间点 */
    currentTime: number,
    /** 总时长（决定时间轴总长度基准） */
    totalTime: number,
    /** 缩放比例（默认 1） */
    scale?: number,
    /** 时间轴指示器（中线）的 HTML 属性 */
    indicator?: HTMLAttributes<HTMLDivElement>
}

interface itemsType {
    /** [start, end] 或仅起始时间；结束时间默认为下一个 item 的起始或 totalTime */
    time: [number, number] | number,
    style?: CSSProperties,
    content?: ReactNode,
    /** 显示层级（仅水平时间轴有效） */
    level?: number
}
````

`Vertical` 扩展参数：

````typescript
{
    /** 时间轴过去后保留前几个项目不消失，默认 2 */
    prev?: number,
    /** 指示器距离左侧的百分比位置，默认 10 */
    left?: number,
    /** 时间轴容器总高度 */
    height?: CSSProperties['height']
}
````

- **水平模式**：多个 items 时间重叠时自动纵向排列，可用 `level` 强制指定行（Level 0 为最上方）。
- **垂直模式**：不受 `level` 影响，始终每行一个 item，按时间进度自动消失并向上补位。
