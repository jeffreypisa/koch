export function kochForms() {
    document.querySelectorAll('.koch-form-copy .ff-el-group').forEach(group => {
        const input = group.querySelector('input:not([type="hidden"]), textarea');
        const label = group.querySelector('.ff-el-input--label');
        if (!input || !label) return;
        if (!input.placeholder) input.placeholder = label.textContent.trim().replace(/\s*\*$/, '');
        label.classList.add('visually-hidden');
    });
}
