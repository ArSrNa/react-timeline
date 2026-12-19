import Horizontal from './Component';
import Vertical from './Vertical';
import TraceWaterfall from './TraceWaterfall';
import type { PropsType, itemsType } from './utils';
import {
    buildRows,
    buildTicks,
    formatDuration,
    formatTime,
    getActiveAt,
    getClipEnd,
    getTopActiveAt,
    resolveRange
} from './waterfall';
import type {
    TimelineClip,
    TimelineTrack,
    TimelineLabels,
    TimeFormat,
    TimelineRange,
    TimelineRow,
    TraceWaterfallProps
} from './waterfall';

/**
 * @deprecated 自 3.0.0 起不再维护，请改用 `TraceWaterfall`。
 */
export default Horizontal;
export {
    /** @deprecated 自 3.0.0 起不再维护，请改用 `TraceWaterfall`。 */
    Vertical,
    TraceWaterfall,
    buildRows,
    buildTicks,
    formatDuration,
    formatTime,
    getActiveAt,
    getClipEnd,
    getTopActiveAt,
    resolveRange,
    type PropsType,
    type itemsType,
    type TimelineClip,
    type TimelineTrack,
    type TimelineLabels,
    type TimeFormat,
    type TimelineRange,
    type TimelineRow,
    type TraceWaterfallProps
}
