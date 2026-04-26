import toast from 'react-hot-toast';

export function requestLocation(onSuccess) {
  if (!navigator.geolocation) {
    toast.error('Your browser does not support location services.');
    return;
  }

  navigator.geolocation.getCurrentPosition(
    pos => onSuccess(pos.coords.latitude, pos.coords.longitude),
    err => {
      if (err.code === 1) {
        toast.error('Location blocked. Allow location access in your browser settings, then try again.');
      } else if (err.code === 2) {
        toast.error('Location unavailable. Make sure your device has location enabled.');
      } else {
        toast.error('Location request timed out. Please try again.');
      }
    },
    { timeout: 10000, enableHighAccuracy: false }
  );
}
