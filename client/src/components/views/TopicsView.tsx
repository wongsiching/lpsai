// 快樂教室 — 教學進度管理
import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { nanoid } from 'nanoid';
import type { Topic } from '@/lib/types';
import { Plus, Trash2, BookMarked, X, CheckCircle, Clock, Circle } from 'lucide-react';
import { toast } from 'sonner';

const STATUS_CONFIG = {
  'not-started': { label: '未開始', icon: <Circle size={14} />, color: 'text-gray-400', bg: 'bg-gray-50', border: 'border-gray-200' },
  'in-progress': { label: '進行中', icon: <Clock size={14} />, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
  'completed': { label: '已完成', icon: <CheckCircle size={14} />, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' },
};

const PRIORITY_CONFIG = {
  high: { label: '高', bg: 'bg-red-100', text: 'text-red-600' },
  medium: { label: '中', bg: 'bg-amber-100', text: 'text-amber-600' },
  low: { label: '低', bg: 'bg-gray-100', text: 'text-gray-500' },
};

interface AddTopicDialogProps {
  classId: string;
  onClose: () => void;
}

function AddTopicDialog({ classId, onClose }: AddTopicDialogProps) {
  const { dispatch } = useApp();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<Topic['status']>('not-started');
  const [priority, setPriority] = useState<Topic['priority']>('medium');
  const [targetDate, setTargetDate] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const topic: Topic = {
      id: nanoid(), classId, title: title.trim(), description: description.trim(),
      status, priority, targetDate, createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_TOPIC', payload: topic });
    toast.success(`課題「${title}」已新增`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-96 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800 text-lg">新增課題</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-600 block mb-1">課題名稱 *</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="輸入課題名稱"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" autoFocus />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600 block mb-1">說明</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="課題說明（選填）" rows={2}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-gray-600 block mb-1">狀態</label>
              <select value={status} onChange={e => setStatus(e.target.value as Topic['status'])}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="not-started">未開始</option>
                <option value="in-progress">進行中</option>
                <option value="completed">已完成</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 block mb-1">優先級</label>
              <select value={priority} onChange={e => setPriority(e.target.value as Topic['priority'])}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="high">高</option>
                <option value="medium">中</option>
                <option value="low">低</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600 block mb-1">目標完成日期</label>
            <input type="date" value={targetDate} onChange={e => setTargetDate(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600 hover:bg-gray-50">取消</button>
            <button type="submit" className="flex-1 bg-blue-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-700">新增</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TopicCard({ topic }: { topic: Topic }) {
  const { dispatch } = useApp();
  const status = STATUS_CONFIG[topic.status];
  const priority = PRIORITY_CONFIG[topic.priority];

  const cycleStatus = () => {
    const order: Topic['status'][] = ['not-started', 'in-progress', 'completed'];
    const next = order[(order.indexOf(topic.status) + 1) % order.length];
    dispatch({ type: 'UPDATE_TOPIC', payload: { ...topic, status: next } });
  };

  return (
    <div className={`bg-white rounded-xl border ${status.border} shadow-sm p-4 hover:shadow-md transition-shadow`}>
      <div className="flex items-start gap-3">
        <button
          onClick={cycleStatus}
          className={`mt-0.5 ${status.color} hover:opacity-70 transition-opacity shrink-0`}
        >
          {status.icon}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className={`font-semibold text-sm ${topic.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-800'}`}>
              {topic.title}
            </h3>
            <div className="flex items-center gap-1 shrink-0">
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${priority.bg} ${priority.text}`}>
                {priority.label}
              </span>
              <button
                onClick={() => { if (confirm('確定刪除此課題？')) dispatch({ type: 'DELETE_TOPIC', payload: topic.id }); }}
                className="text-gray-300 hover:text-red-500 transition-colors"
              >
                <Trash2 size={12} />
              </button>
            </div>
          </div>
          {topic.description && <p className="text-xs text-gray-400 mt-0.5">{topic.description}</p>}
          <div className="flex items-center gap-3 mt-2">
            <button
              onClick={cycleStatus}
              className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full ${status.bg} ${status.color} font-medium hover:opacity-80`}
            >
              {status.label}
            </button>
            <span className="text-[10px] text-gray-400">目標：{topic.targetDate}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TopicsView() {
  const { activeClass, activeTopics } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState<Topic['status'] | 'all'>('all');

  if (!activeClass) return null;

  const filtered = activeTopics.filter(t => filter === 'all' || t.status === filter);
  const grouped = {
    'in-progress': filtered.filter(t => t.status === 'in-progress'),
    'not-started': filtered.filter(t => t.status === 'not-started'),
    'completed': filtered.filter(t => t.status === 'completed'),
  };

  return (
    <div className="flex-1 overflow-y-auto p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-gray-800">教學進度</h2>
          <p className="text-sm text-gray-500">{activeClass.name} · {activeTopics.length} 個課題</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus size={15} /> 新增課題
        </button>
      </div>

      {/* 篩選 */}
      <div className="flex items-center gap-2 mb-4">
        {(['all', 'in-progress', 'not-started', 'completed'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === f ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}>
            {f === 'all' ? '全部' : STATUS_CONFIG[f].label}
            {f !== 'all' && ` (${activeTopics.filter(t => t.status === f).length})`}
          </button>
        ))}
      </div>

      {activeTopics.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <BookMarked size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-base font-medium">暫無課題記錄</p>
          <p className="text-sm mt-1">點擊「新增課題」開始規劃教學進度</p>
        </div>
      ) : filter !== 'all' ? (
        <div className="space-y-2">
          {filtered.map(t => <TopicCard key={t.id} topic={t} />)}
        </div>
      ) : (
        <div className="space-y-5">
          {grouped['in-progress'].length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Clock size={14} className="text-blue-600" />
                <span className="text-sm font-semibold text-blue-600">進行中</span>
              </div>
              <div className="space-y-2">{grouped['in-progress'].map(t => <TopicCard key={t.id} topic={t} />)}</div>
            </div>
          )}
          {grouped['not-started'].length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Circle size={14} className="text-gray-400" />
                <span className="text-sm font-semibold text-gray-500">未開始</span>
              </div>
              <div className="space-y-2">{grouped['not-started'].map(t => <TopicCard key={t.id} topic={t} />)}</div>
            </div>
          )}
          {grouped['completed'].length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle size={14} className="text-green-600" />
                <span className="text-sm font-semibold text-green-600">已完成</span>
              </div>
              <div className="space-y-2">{grouped['completed'].map(t => <TopicCard key={t.id} topic={t} />)}</div>
            </div>
          )}
        </div>
      )}

      {showAdd && <AddTopicDialog classId={activeClass.id} onClose={() => setShowAdd(false)} />}
    </div>
  );
}
