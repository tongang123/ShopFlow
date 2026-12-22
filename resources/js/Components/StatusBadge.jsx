import { ORDER_STATUS_META } from '../lib/format';

export default function StatusBadge({ status }) {
    const meta = ORDER_STATUS_META[status] || {
        label: status,
        classes: 'bg-slate-100 text-slate-700 border-slate-200',
    };

    return (
        <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.classes}`}
        >
            {meta.label}
        </span>
    );
}
