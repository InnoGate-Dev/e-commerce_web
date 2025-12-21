import React, { useState } from 'react';
import { Bell, Check, Clock, AlertCircle, Package, ShoppingCart, User, Trash2, Mail, CheckCheck, Settings, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'order' | 'system' | 'promotion' | 'account';
  timestamp: string;
  isRead: boolean;
  priority: 'low' | 'medium' | 'high';
}

const NotificationsSection = () => {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 1,
      title: 'Order Delivered',
      message: 'Your order #ORD-001 has been delivered successfully.',
      type: 'order',
      timestamp: '2 minutes ago',
      isRead: false,
      priority: 'high'
    },
    {
      id: 2,
      title: 'New Product Available',
      message: 'Check out our new collection of organic vegetables.',
      type: 'promotion',
      timestamp: '1 hour ago',
      isRead: false,
      priority: 'medium'
    },
    {
      id: 3,
      title: 'Account Security',
      message: 'Your password was changed successfully.',
      type: 'account',
      timestamp: '3 hours ago',
      isRead: true,
      priority: 'high'
    },
    {
      id: 4,
      title: 'System Maintenance',
      message: 'Scheduled maintenance on Sunday 2 AM - 4 AM.',
      type: 'system',
      timestamp: '1 day ago',
      isRead: true,
      priority: 'low'
    },
    {
      id: 5,
      title: 'Order Confirmed',
      message: 'Your order #ORD-002 has been confirmed and is being prepared.',
      type: 'order',
      timestamp: '2 days ago',
      isRead: false,
      priority: 'medium'
    }
  ]);

  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const { toast } = useToast();

  const getIcon = (type: string) => {
    switch (type) {
      case 'order':
        return <ShoppingCart className="w-4 h-4" />;
      case 'system':
        return <AlertCircle className="w-4 h-4" />;
      case 'promotion':
        return <Package className="w-4 h-4" />;
      case 'account':
        return <User className="w-4 h-4" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'order':
        return 'bg-blue-500';
      case 'system':
        return 'bg-orange-500';
      case 'promotion':
        return 'bg-green-500';
      case 'account':
        return 'bg-purple-500';
      default:
        return 'bg-gray-500';
    }
  };

  const markAsRead = (id: number) => {
    setNotifications(notifications.map(notif => 
      notif.id === id ? { ...notif, isRead: true } : notif
    ));
  };

  const deleteNotification = (id: number) => {
    setNotifications(notifications.filter(notif => notif.id !== id));
    toast({
      title: "Notification removed",
      description: "The notification has been deleted.",
    });
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(notif => ({ ...notif, isRead: true })));
    toast({
      title: "Success",
      description: "All notifications marked as read.",
    });
  };

  const clearAll = () => {
    setNotifications([]);
    toast({
      title: "All cleared",
      description: "All notifications have been removed.",
    });
  };

  const filteredNotifications = notifications.filter(notif => {
    const matchesReadFilter = filter === 'all' || 
      (filter === 'unread' && !notif.isRead) || 
      (filter === 'read' && notif.isRead);
    const matchesTypeFilter = !typeFilter || notif.type === typeFilter;
    return matchesReadFilter && matchesTypeFilter;
  });

  const unreadCount = notifications.filter(notif => !notif.isRead).length;

  const typeCategories = [
    { type: 'order', label: 'Orders', color: 'bg-blue-500' },
    { type: 'promotion', label: 'Promotions', color: 'bg-green-500' },
    { type: 'account', label: 'Account', color: 'bg-purple-500' },
    { type: 'system', label: 'System', color: 'bg-orange-500' },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-3">
              <div className="relative">
                <Bell className="w-7 h-7 text-gray-700" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold">
                    {unreadCount}
                  </span>
                )}
              </div>
              Notifications
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Stay updated with your latest activities
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Button 
              onClick={markAllAsRead}
              variant="outline"
              size="sm"
              disabled={unreadCount === 0}
              className="hidden sm:flex"
            >
              <CheckCheck className="w-4 h-4 mr-2" />
              Mark all read
            </Button>
            <Button 
              onClick={clearAll}
              variant="outline"
              size="sm"
              disabled={notifications.length === 0}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Clear all</span>
            </Button>
          </div>
        </div>

        {/* Type Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <button
            onClick={() => setTypeFilter(null)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
              typeFilter === null
                ? 'bg-gray-900 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All types
          </button>
          {typeCategories.map((cat) => (
            <button
              key={cat.type}
              onClick={() => setTypeFilter(cat.type)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap flex items-center gap-2 ${
                typeFilter === cat.type
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${cat.color}`}></div>
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Read/Unread Tabs */}
      <div className="flex gap-4 mb-6 border-b">
        <button
          onClick={() => setFilter('all')}
          className={`pb-3 px-1 text-sm font-medium transition-colors relative ${
            filter === 'all'
              ? 'text-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          All
          {filter === 'all' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900 rounded-full"></div>
          )}
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`pb-3 px-1 text-sm font-medium transition-colors relative flex items-center gap-2 ${
            filter === 'unread'
              ? 'text-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Unread
          {unreadCount > 0 && (
            <span className="bg-blue-500 text-white text-xs rounded-full px-2 py-0.5 font-semibold">
              {unreadCount}
            </span>
          )}
          {filter === 'unread' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900 rounded-full"></div>
          )}
        </button>
        <button
          onClick={() => setFilter('read')}
          className={`pb-3 px-1 text-sm font-medium transition-colors relative ${
            filter === 'read'
              ? 'text-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Read
          {filter === 'read' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900 rounded-full"></div>
          )}
        </button>
      </div>

      {/* Notifications List */}
      <div className="space-y-2">
        {filteredNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Bell className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No notifications</h3>
            <p className="text-gray-500 max-w-sm">
              {filter === 'unread' 
                ? "You're all caught up! No new notifications to show." 
                : typeFilter 
                ? `No ${typeFilter} notifications found.`
                : "You don't have any notifications yet."}
            </p>
          </div>
        ) : (
          filteredNotifications.map((notification) => (
            <div
              key={notification.id}
              className={`group relative rounded-xl border transition-all duration-200 hover:shadow-md ${
                !notification.isRead 
                  ? 'bg-blue-50 border-blue-200 hover:bg-blue-100' 
                  : 'bg-white hover:bg-gray-50'
              }`}
            >
              <div className="p-4">
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className={`flex-shrink-0 w-10 h-10 ${getTypeColor(notification.type)} rounded-full flex items-center justify-center text-white`}>
                    {getIcon(notification.type)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-1">
                      <h3 className={`font-semibold text-gray-900 ${!notification.isRead ? 'font-bold' : ''}`}>
                        {notification.title}
                      </h3>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {!notification.isRead && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        )}
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                      {notification.message}
                    </p>
                    
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {notification.timestamp}
                      </span>
                      {notification.priority === 'high' && (
                        <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-xs">
                          High priority
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!notification.isRead && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markAsRead(notification.id)}
                        className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-100"
                        title="Mark as read"
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteNotification(notification.id)}
                      className="h-8 w-8 p-0 text-gray-400 hover:text-red-600 hover:bg-red-50"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Mobile Quick Actions */}
      {unreadCount > 0 && (
        <div className="fixed bottom-6 right-6 sm:hidden">
          <Button
            onClick={markAllAsRead}
            className="rounded-full shadow-lg h-14 w-14 p-0"
          >
            <CheckCheck className="w-5 h-5" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default NotificationsSection;