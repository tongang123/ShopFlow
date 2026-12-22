export function formatPrice(cents) {
    const amount = (Number(cents) || 0) / 100;
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(amount);
}

export function formatDate(isoString) {
    if (!isoString) return '';
    return new Date(isoString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

export const ORDER_STATUS_META = {
    pending: {
        label: 'Pending',
        classes: 'bg-amber-100 text-amber-800 border-amber-200',
    },
    processing: {
        label: 'Processing',
        classes: 'bg-blue-100 text-blue-800 border-blue-200',
    },
    shipped: {
        label: 'Shipped',
        classes: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    },
    delivered: {
        label: 'Delivered',
        classes: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    },
    cancelled: {
        label: 'Cancelled',
        classes: 'bg-rose-100 text-rose-800 border-rose-200',
    },
};
