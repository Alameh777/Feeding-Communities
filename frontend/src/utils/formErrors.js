import toast from 'react-hot-toast';

// Parses 422 validation errors or generic error messages and fires toasts
export function handleApiError(err, fallback = 'Something went wrong.') {
  const data = err.response?.data;
  if (data?.errors) {
    Object.entries(data.errors).forEach(([field, messages]) => {
      const label = field.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      messages.forEach(msg => toast.error(`${label}: ${msg}`));
    });
  } else {
    toast.error(data?.message || fallback);
  }
}
