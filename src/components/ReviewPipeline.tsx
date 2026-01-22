import { useEffect, useState } from 'react';
import { Briefcase, MessageSquare, MonitorPlay, Edit2, Send } from 'lucide-react';
import { ReviewPipelineItem } from '../types';
import { fetchReviewPipeline, addActivityLog } from '../lib/database';

interface ReviewPipelineProps {
  isAdminMode: boolean;
  onEditItem: (item: ReviewPipelineItem) => void;
  onItemClick: (item: ReviewPipelineItem) => void;
  onAudienceMessage?: (item: ReviewPipelineItem) => void;
}

export const ReviewPipeline = ({ isAdminMode, onEditItem, onItemClick, onAudienceMessage }: ReviewPipelineProps) => {
  const [items, setItems] = useState<ReviewPipelineItem[]>([]);
  const [activeMessageId, setActiveMessageId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');

  useEffect(() => {
    loadPipeline();
  }, []);

  const loadPipeline = async () => {
    try {
      const data = await fetchReviewPipeline();
      setItems(data);
    } catch (error) {
      console.error('Failed to load review pipeline:', error);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Review':
        return <Briefcase className="w-5 h-5" />;
      case 'Interview':
        return <MessageSquare className="w-5 h-5" />;
      case 'Demo':
        return <MonitorPlay className="w-5 h-5" />;
      default:
        return <Briefcase className="w-5 h-5" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Confirmed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Pending':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'group-hover:shadow-[0_8px_16px_rgba(16,185,129,0.2)]';
      case 'Confirmed':
        return 'group-hover:shadow-[0_8px_16px_rgba(59,130,246,0.2)]';
      case 'Pending':
        return 'group-hover:shadow-[0_8px_16px_rgba(107,114,128,0.2)]';
      default:
        return 'group-hover:shadow-[0_8px_16px_rgba(107,114,128,0.2)]';
    }
  };

  const handleAudienceMessage = async (item: ReviewPipelineItem) => {
    if (messageText.trim()) {
      try {
        await addActivityLog(`${item.company_name} - ${messageText}`);
        setMessageText('');
        setActiveMessageId(null);
        if (onAudienceMessage) onAudienceMessage(item);
      } catch (error) {
        console.error('Failed to post message:', error);
      }
    }
  };

  return (
    <div className="mb-12">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Upcoming Reviews & Interviews</h2>
        <p className="text-gray-600">Live review pipeline updated during the event</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {items.map((item) => (
          <div key={item.id} className="flex flex-col">
            <div
              onClick={() => onItemClick(item)}
              className={`group bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200 p-4 hover:border-gray-300 transition-all duration-300 cursor-pointer hover:shadow-lg hover:-translate-y-1 relative flex-1 ${getStatusBgColor(item.status)}`}
            >
              {isAdminMode && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditItem(item);
                  }}
                  className="absolute top-3 right-3 p-1.5 bg-white rounded-lg shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-50"
                >
                  <Edit2 className="w-4 h-4 text-gray-600" />
                </button>
              )}

              <div className="flex flex-col items-center text-center h-full">
                <div className="w-14 h-14 bg-white border-2 border-gray-200 rounded-lg flex items-center justify-center mb-3 shadow-sm group-hover:shadow-md transition-shadow">
                  {item.logo_url ? (
                    <img src={item.logo_url} alt={item.company_name} className="w-10 h-10 object-contain" />
                  ) : (
                    getTypeIcon(item.type)
                  )}
                </div>

                <h3 className="font-semibold text-gray-900 mb-2 text-sm line-clamp-2">{item.company_name}</h3>

                <div className="flex flex-col gap-2 w-full">
                  <div className="flex items-center justify-center gap-1.5 text-xs text-gray-600">
                    {getTypeIcon(item.type)}
                    <span className="truncate">{item.type}</span>
                  </div>

                  <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${getStatusColor(item.status)}`}>
                    {item.status}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveMessageId(activeMessageId === item.id ? null : item.id);
              }}
              className="mt-2 w-full px-3 py-2 bg-blue-50 text-blue-600 text-xs font-medium rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              Write to Audience
            </button>

            {activeMessageId === item.id && (
              <div className="mt-2 p-3 bg-white rounded-lg border border-gray-200 shadow-md">
                <textarea
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Post a message to your followers..."
                  className="w-full text-xs p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows={3}
                />
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => handleAudienceMessage(item)}
                    className="flex-1 px-2 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Post
                  </button>
                  <button
                    onClick={() => {
                      setActiveMessageId(null);
                      setMessageText('');
                    }}
                    className="flex-1 px-2 py-1.5 bg-gray-200 text-gray-700 text-xs font-medium rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
