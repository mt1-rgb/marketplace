// ajaxHelper.ts
export async function ajaxRequest({ data = {}, type = '' }) {
  let url = window.ps_ajax_url;

  let formData;
  if (data instanceof FormData) {
    formData = data;

    formData.append('action', 'plugins_silo');

    formData.append('type', type);

  } else {
    formData = new FormData();
    formData.append('action', 'plugins_silo');
    formData.append('type', type);
    Object.entries(data).forEach(([key, value]) => {
      formData.append(key, value);
    });
  }
  const options = {
    method: 'POST',
    credentials: 'same-origin',
  };
  return fetch(url, { ...options, body: formData }).then(res => res.json());
}
