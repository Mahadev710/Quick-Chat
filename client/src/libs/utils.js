

export function formatMessageTime(date) {
  if (!date) return '';
  
  const messageDate = new Date(date);
  const now = new Date();
  const diffInHours = (now - messageDate) / (1000 * 60 * 60);
  
  if (diffInHours < 24) {
    // Show time if less than 24 hours ago
    return messageDate.toLocaleTimeString("en-US", { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  } else {
    // Show date if more than 24 hours ago
    return messageDate.toLocaleDateString("en-US", { 
      month: 'short', 
      day: 'numeric' 
    });
  }
}