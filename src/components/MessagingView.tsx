import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { MessageSquare, Bell, Send, Trash2, Mail, MailOpen, AlertCircle } from 'lucide-react';
import { Database } from '../lib/database.types';
import ErrorMessage from './ErrorMessage';

type Message = Database['public']['Tables']['messages']['Row'];
type Notification = Database['public']['Tables']['notifications']['Row'];
type Contractor = Database['public']['Tables']['contractors']['Row'];

interface MessagingViewProps {
  projectId: string;
}

export default function MessagingView({ projectId }: MessagingViewProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [contractors, setContractors] = useState<Contractor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'messages' | 'notifications'>('messages');
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [messageForm, setMessageForm] = useState({
    contractor_id: '',
    recipient_name: '',
    subject: '',
    body: '',
  });

  useEffect(() => {
    loadData();
  }, [projectId]);

  const loadData = async () => {
    try {
      setError(null);
      const [messagesRes, notificationsRes, contractorsRes] = await Promise.all([
        supabase
          .from('messages')
          .select('*')
          .eq('project_id', projectId)
          .order('sent_at', { ascending: false }),
        supabase
          .from('notifications')
          .select('*')
          .or(`project_id.eq.${projectId},project_id.is.null`)
          .order('created_at', { ascending: false }),
        supabase
          .from('contractors')
          .select('*')
          .order('name'),
      ]);

      if (messagesRes.error) throw messagesRes.error;
      if (notificationsRes.error) throw notificationsRes.error;
      if (contractorsRes.error) throw contractorsRes.error;

      setMessages(messagesRes.data || []);
      setNotifications(notificationsRes.data || []);
      setContractors(contractorsRes.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const { error: insertError } = await supabase
        .from('messages')
        .insert({
          project_id: projectId,
          contractor_id: messageForm.contractor_id || null,
          sender_name: 'You',
          recipient_name: messageForm.recipient_name,
          subject: messageForm.subject,
          body: messageForm.body,
        });

      if (insertError) throw insertError;

      await loadData();
      setShowComposeModal(false);
      setMessageForm({
        contractor_id: '',
        recipient_name: '',
        subject: '',
        body: '',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
    }
  };

  const handleMarkMessageRead = async (message: Message) => {
    try {
      const { error: updateError } = await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('id', message.id);

      if (updateError) throw updateError;
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark message as read');
    }
  };

  const handleMarkNotificationRead = async (notification: Notification) => {
    try {
      const { error: updateError } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notification.id);

      if (updateError) throw updateError;
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark notification as read');
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (!confirm('Delete this message?')) return;

    try {
      const { error: deleteError } = await supabase
        .from('messages')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete message');
    }
  };

  const handleDeleteNotification = async (id: string) => {
    try {
      const { error: deleteError } = await supabase
        .from('notifications')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete notification');
    }
  };

  const unreadMessagesCount = messages.filter(m => !m.is_read).length;
  const unreadNotificationsCount = notifications.filter(n => !n.is_read).length;

  const getPriorityColor = (priority: string): string => {
    const colors: Record<string, string> = {
      low: 'bg-gray-100 text-gray-700',
      medium: 'bg-yellow-100 text-yellow-700',
      high: 'bg-red-100 text-red-700',
    };
    return colors[priority] || colors.medium;
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, JSX.Element> = {
      payment_due: <DollarSign className="w-5 h-5" />,
      milestone_reached: <CheckCircle className="w-5 h-5" />,
      budget_alert: <AlertCircle className="w-5 h-5" />,
      task_overdue: <Clock className="w-5 h-5" />,
    };
    return icons[type] || <Bell className="w-5 h-5" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Communications</h2>
        <button
          onClick={() => setShowComposeModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Send className="w-5 h-5" />
          Compose Message
        </button>
      </div>

      {error && <ErrorMessage message={error} onClose={() => setError(null)} />}

      <div className="border-b border-gray-200">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab('messages')}
            className={`flex items-center gap-2 px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'messages'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            Messages
            {unreadMessagesCount > 0 && (
              <span className="px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full">
                {unreadMessagesCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('notifications')}
            className={`flex items-center gap-2 px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'notifications'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            <Bell className="w-5 h-5" />
            Notifications
            {unreadNotificationsCount > 0 && (
              <span className="px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full">
                {unreadNotificationsCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {activeTab === 'messages' ? (
        <div className="space-y-3">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`p-4 bg-white border rounded-lg hover:shadow-md transition-shadow ${
                message.is_read ? 'border-gray-200' : 'border-blue-300 bg-blue-50'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  {message.is_read ? (
                    <MailOpen className="w-5 h-5 text-gray-400 mt-1" />
                  ) : (
                    <Mail className="w-5 h-5 text-blue-600 mt-1" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-800">{message.recipient_name}</span>
                      <span className="text-xs text-gray-500">
                        {new Date(message.sent_at).toLocaleString()}
                      </span>
                    </div>
                    <h4 className="font-medium text-gray-800 mb-2">{message.subject}</h4>
                    <p className="text-sm text-gray-600 whitespace-pre-wrap">{message.body}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  {!message.is_read && (
                    <button
                      onClick={() => handleMarkMessageRead(message)}
                      className="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                    >
                      Mark Read
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteMessage(message.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {messages.length === 0 && (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <MessageSquare className="mx-auto h-12 w-12 text-gray-400 mb-3" />
              <p className="text-gray-600">No messages yet</p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-4 bg-white border rounded-lg hover:shadow-md transition-shadow ${
                notification.is_read ? 'border-gray-200' : 'border-blue-300 bg-blue-50'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <div className={`p-2 rounded-lg ${getPriorityColor(notification.priority)}`}>
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-gray-800">{notification.title}</h4>
                      <span className={`text-xs px-2 py-0.5 rounded font-medium ${getPriorityColor(notification.priority)}`}>
                        {notification.priority}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(notification.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{notification.message}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  {!notification.is_read && (
                    <button
                      onClick={() => handleMarkNotificationRead(notification)}
                      className="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                    >
                      Mark Read
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteNotification(notification.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {notifications.length === 0 && (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <Bell className="mx-auto h-12 w-12 text-gray-400 mb-3" />
              <p className="text-gray-600">No notifications yet</p>
            </div>
          )}
        </div>
      )}

      {showComposeModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Compose Message</h3>

            <form onSubmit={handleSendMessage} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contractor (Optional)</label>
                <select
                  value={messageForm.contractor_id}
                  onChange={(e) => {
                    const contractor = contractors.find(c => c.id === e.target.value);
                    setMessageForm({
                      ...messageForm,
                      contractor_id: e.target.value,
                      recipient_name: contractor ? contractor.name : '',
                    });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select contractor...</option>
                  {contractors.map((contractor) => (
                    <option key={contractor.id} value={contractor.id}>
                      {contractor.name} - {contractor.trade}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Recipient Name</label>
                <input
                  type="text"
                  value={messageForm.recipient_name}
                  onChange={(e) => setMessageForm({ ...messageForm, recipient_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                <input
                  type="text"
                  value={messageForm.subject}
                  onChange={(e) => setMessageForm({ ...messageForm, subject: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                <textarea
                  value={messageForm.body}
                  onChange={(e) => setMessageForm({ ...messageForm, body: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={6}
                  required
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowComposeModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Send Message
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function DollarSign({ className }: { className: string }) {
  return <span className={className}>$</span>;
}

function CheckCircle({ className }: { className: string }) {
  return <div className={className}>✓</div>;
}

function Clock({ className }: { className: string }) {
  return <div className={className}>⏰</div>;
}
