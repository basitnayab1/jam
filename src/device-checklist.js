const helper = document.querySelector('[data-setup-helper]');
if (helper) {
  const form = helper.querySelector('[data-setup-form]');
  const result = helper.querySelector('[data-setup-result]');
  const output = helper.querySelector('[data-setup-message]');
  const send = helper.querySelector('[data-setup-send]');
  helper.hidden = false;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const model = form.elements.model.value.trim();
    form.elements.model.setCustomValidity(model ? '' : 'Enter your device brand and model.');
    if (!form.reportValidity()) return;
    const software = form.elements.software.value.trim();
    const message = `Hi QuickTV Pakage, please check my setup before I order. Device type: ${form.elements.deviceType.value}. Brand/model: ${model}.${software ? ` Software: ${software}.` : ''} Preferred quality: ${form.elements.quality.value}. Simultaneous screens wanted: ${form.elements.screens.value}. Please confirm compatibility, the app required, allowed connections, actual source quality, total price and setup steps.`;
    output.textContent = message;
    send.href = 'https://wa.me/447754271228?text=' + encodeURIComponent(message);
    result.hidden = false;
    result.focus();
  });
  form.elements.model.addEventListener('input', () => {
    form.elements.model.setCustomValidity('');
    result.hidden = true;
  });
  form.addEventListener('input', () => { result.hidden = true; });
  form.addEventListener('change', () => { result.hidden = true; });
  helper.querySelector('[data-setup-edit]').addEventListener('click', () => {
    result.hidden = true;
    form.elements.model.focus();
  });
}
