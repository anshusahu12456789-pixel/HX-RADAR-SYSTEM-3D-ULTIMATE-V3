export function createNotificationSystem(options = {}) {
  const container = options.container || null;
  const maxNotifications = options.maxNotifications || 5;
  const duration = options.duration || 4000;

  const notifications = [];
  const listeners = new Set();

  function notifyListeners(notification) {
    for (const listener of listeners) {
      try {
        listener({ ...notification });
      } catch (error) {
        console.error("Notification listener failed:", error);
      }
    }
  }

  function remove(id) {
    const index = notifications.findIndex(
      item => item.id === id
    );

    if (index === -1) return false;

    const [notification] = notifications.splice(index, 1);

    if (notification.timer) {
      clearTimeout(notification.timer);
    }

    notification.element?.remove();

    return true;
  }

  function show(message, type = "info") {
    const validTypes = [
      "info",
      "success",
      "warning",
      "error"
    ];

    if (!validTypes.includes(type)) {
      type = "info";
    }

    const notification = {
      id: `${Date.now()}-${notifications.length}`,
      message: String(message),
      type,
      timestamp: Date.now(),
      element: null,
      timer: null
    };

    notifications.push(notification);

    if (notifications.length > maxNotifications) {
      remove(notifications[0].id);
    }

    if (container) {
      const element = document.createElement("div");

      element.className = `notification notification-${type}`;
      element.textContent = notification.message;
      element.dataset.notificationId = notification.id;

      container.appendChild(element);

      notification.element = element;
    }

    notification.timer = setTimeout(() => {
      remove(notification.id);
    }, duration);

    notifyListeners(notification);

    return notification.id;
  }

  function success(message) {
    return show(message, "success");
  }

  function warning(message) {
    return show(message, "warning");
  }

  function error(message) {
    return show(message, "error");
  }

  function getHistory() {
    return notifications.map(item => ({
      id: item.id,
      message: item.message,
      type: item.type,
      timestamp: item.timestamp
    }));
  }

  function clear() {
    for (const notification of [...notifications]) {
      remove(notification.id);
    }
  }

  function subscribe(listener) {
    if (typeof listener !== "function") {
      throw new TypeError("A listener function is required");
    }

    listeners.add(listener);

    return () => listeners.delete(listener);
  }

  function dispose() {
    clear();
    listeners.clear();
  }

  return {
    show,
    success,
    warning,
    error,
    remove,
    getHistory,
    clear,
    subscribe,
    dispose
  };
  }
