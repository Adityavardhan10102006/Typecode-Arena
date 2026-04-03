/**
 * TypeCode Arena - Global App utilities (Toasts, Spinners)
 */

window.showSpinner = function(text = 'Loading...') {
  const overlay = document.getElementById('spinner-overlay');
  const label = document.getElementById('spinner-label');
  if (overlay && label) {
    label.innerText = text;
    overlay.classList.add('show');
  }
};

window.hideSpinner = function() {
  const overlay = document.getElementById('spinner-overlay');
  if (overlay) overlay.classList.remove('show');
};

window.showToast = function(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  // Icon based on type
  let icon = '';
  switch(type) {
    case 'success': icon = '✅'; break;
    case 'error':   icon = '❌'; break;
    case 'warning': icon = '⚠️'; break;
    case 'info':    icon = 'ℹ️'; break;
  }

  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
  
  container.appendChild(toast);

  // Click to dismiss
  toast.onclick = () => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  };

  // Auto remove
  setTimeout(() => {
    if (toast.parentElement) {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }
  }, 4000);
};
