import React, { useState } from 'react';
import {
  Plus,
  Check,
  Trash2,
  Pencil,
  ArrowUp,
  ArrowDown,
  Target,
  X,
} from 'lucide-react';
import { Task, TaskCategory } from '../types';
import { ThemeTokens } from '../utils/themes';

interface TasksViewProps {
  theme: ThemeTokens;
  tasks: Task[];
  activeTaskId: string | null;
  onAddTask: (title: string, category: TaskCategory, estimatedPomodoros: number) => void;
  onToggleComplete: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onEditTask: (id: string, title: string, category: TaskCategory, estimatedPomodoros: number) => void;
  onMoveTask: (id: string, direction: 'up' | 'down') => void;
  onSelectActiveTask: (id: string) => void;
}

const CATEGORIES: TaskCategory[] = ['Study', 'Coding', 'Reading', 'Self-Care'];

const CATEGORY_COLORS: Record<TaskCategory, string> = {
  Study: '#FFD6E7',
  Coding: '#D8F3DC',
  Reading: '#E2D4FF',
  'Self-Care': '#FFE5B4',
};

export const TasksView: React.FC<TasksViewProps> = ({
  theme,
  tasks,
  activeTaskId,
  onAddTask,
  onToggleComplete,
  onDeleteTask,
  onEditTask,
  onMoveTask,
  onSelectActiveTask,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Study');
  const [estimate, setEstimate] = useState(2);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState<TaskCategory>('Study');
  const [editEstimate, setEditEstimate] = useState(2);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddTask(trimmed, category, estimate);
    setTitle('');
    setEstimate(2);
  };

  const beginEdit = (task: Task) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditCategory(task.category);
    setEditEstimate(task.estimatedPomodoros);
  };

  const saveEdit = (id: string) => {
    const trimmed = editTitle.trim();
    if (trimmed) {
      onEditTask(id, trimmed, editCategory, editEstimate);
    }
    setEditingId(null);
  };

  return (
    <div className="relative z-10 flex h-full w-full flex-col gap-3 p-4 sm:p-5 overflow-hidden">
      {/* Header */}
      <div
        className="pixel-box flex items-center justify-between rounded-2xl px-4 py-2.5"
        style={{ backgroundColor: theme.panelBg }}
      >
        <div>
          <h2 className="font-pixel text-xs sm:text-sm" style={{ color: theme.lcdText }}>
            📖 STUDY TO-DO LIST
          </h2>
          <p className="mt-0.5 text-xs font-semibold opacity-85" style={{ color: theme.lcdText }}>
            Pick a task as your Current Focus Goal & earn strawberry pips!
          </p>
        </div>
        <span
          className="rounded-full border-2 px-3 py-1 font-silkscreen text-[10px] font-bold"
          style={{
            backgroundColor: theme.pillBg,
            borderColor: theme.panelBorder,
            color: theme.lcdText,
          }}
        >
          {tasks.filter((t) => t.completed).length}/{tasks.length} DONE
        </span>
      </div>

      {/* Add New Task Card */}
      <form
        onSubmit={handleSubmit}
        className="pixel-box flex flex-col gap-2.5 rounded-2xl p-3"
        style={{ backgroundColor: theme.panelBg }}
      >
        <div className="flex gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Write a cozy study goal (e.g. Finish chapter 3 notes)..."
            maxLength={90}
            className="flex-1 rounded-xl border-2 bg-white/90 px-3 py-2 text-xs font-semibold outline-none focus:ring-2"
            style={{
              borderColor: theme.panelBorder,
              color: theme.lcdText,
            }}
          />
          <button
            type="submit"
            className="pixel-btn flex items-center gap-1 rounded-xl px-3.5 py-2 font-silkscreen text-[11px] font-bold text-white"
            style={{ background: theme.accentGradient }}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>ADD</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          {/* Category Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className="rounded-full border-[1.5px] px-2.5 py-0.5 text-[11px] font-bold transition-transform"
                style={{
                  backgroundColor: CATEGORY_COLORS[cat],
                  borderColor: category === cat ? theme.panelBorder : 'transparent',
                  color: theme.lcdText,
                  transform: category === cat ? 'scale(1.04)' : 'scale(1)',
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Estimated Pomodoros (1-6) */}
          <div className="flex items-center gap-1.5">
            <span className="font-silkscreen text-[10px]" style={{ color: theme.lcdText }}>
              Est:
            </span>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setEstimate(n)}
                className="h-6 w-6 rounded-md border text-[11px] font-bold transition-colors"
                style={{
                  backgroundColor: estimate === n ? theme.accentSolid : '#FFFFFF',
                  borderColor: theme.panelBorder,
                  color: estimate === n ? '#FFFFFF' : theme.lcdText,
                }}
              >
                {n}
              </button>
            ))}
            <span className="text-xs">🍓</span>
          </div>
        </div>
      </form>

      {/* Scrollable Task List */}
      <div className="pastel-scroll flex-1 space-y-2 overflow-y-auto pr-1">
        {tasks.length === 0 ? (
          <div
            className="pixel-box flex h-40 flex-col items-center justify-center rounded-2xl text-center"
            style={{ backgroundColor: theme.panelBg }}
          >
            <span className="text-2xl mb-1">🍓</span>
            <p className="font-silkscreen text-xs font-bold" style={{ color: theme.lcdText }}>
              No study tasks yet!
            </p>
            <p className="text-xs opacity-75" style={{ color: theme.lcdText }}>
              Add your first goal above to start collecting strawberries.
            </p>
          </div>
        ) : (
          tasks.map((task, idx) => {
            const isActiveGoal = task.id === activeTaskId;
            const isEditing = editingId === task.id;

            return (
              <div
                key={task.id}
                className="pixel-box flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 transition-all"
                style={{
                  backgroundColor: isActiveGoal ? theme.lcdBg : theme.panelBg,
                  opacity: task.completed ? 0.78 : 1,
                }}
              >
                {isEditing ? (
                  <div className="flex flex-1 flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit(task.id);
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      className="min-w-[160px] flex-1 rounded-lg border-2 bg-white px-2.5 py-1 text-xs font-semibold outline-none"
                      style={{ borderColor: theme.panelBorder, color: theme.lcdText }}
                      autoFocus
                    />
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value as TaskCategory)}
                      className="rounded-lg border-2 bg-white px-2 py-1 text-xs font-bold"
                      style={{ borderColor: theme.panelBorder, color: theme.lcdText }}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <select
                      value={editEstimate}
                      onChange={(e) => setEditEstimate(Number(e.target.value))}
                      className="rounded-lg border-2 bg-white px-2 py-1 text-xs font-bold"
                      style={{ borderColor: theme.panelBorder, color: theme.lcdText }}
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>
                          {n} 🍓
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => saveEdit(task.id)}
                      className="pixel-btn rounded-lg px-2.5 py-1 text-xs font-bold text-white"
                      style={{ backgroundColor: theme.accentSolid }}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="pixel-btn rounded-lg bg-white p-1"
                      style={{ color: theme.lcdText }}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      {/* Complete Checkbox */}
                      <button
                        type="button"
                        onClick={() => onToggleComplete(task.id)}
                        aria-label={task.completed ? 'Mark Incomplete' : 'Mark Complete'}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-colors"
                        style={{
                          backgroundColor: task.completed ? theme.accentSolid : '#FFFFFF',
                          borderColor: theme.panelBorder,
                          color: '#FFFFFF',
                        }}
                      >
                        {task.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </button>

                      {/* Task Title + Meta */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`truncate text-xs font-bold ${
                              task.completed ? 'line-through opacity-70' : ''
                            }`}
                            style={{ color: theme.lcdText }}
                          >
                            {task.title}
                          </span>
                          <span
                            className="rounded-full border px-2 py-0.5 text-[10px] font-bold"
                            style={{
                              backgroundColor: CATEGORY_COLORS[task.category],
                              borderColor: theme.panelBorder,
                              color: theme.lcdText,
                            }}
                          >
                            {task.category}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-[10px] font-semibold">
                          <span style={{ color: theme.lcdHighlight }}>
                            {task.completedPomodoros}/{task.estimatedPomodoros} 🍓
                          </span>
                          {isActiveGoal && (
                            <span
                              className="rounded px-1.5 py-0.2 font-silkscreen text-[8px] text-white"
                              style={{ backgroundColor: theme.accentSolid }}
                            >
                              CURRENT GOAL
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Action Controls */}
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onSelectActiveTask(task.id)}
                        title="Set as Current Focus Goal"
                        className="pixel-btn flex h-7 items-center gap-1 rounded-lg px-2 text-[10px] font-bold"
                        style={{
                          backgroundColor: isActiveGoal ? theme.accentSolid : '#FFFFFF',
                          color: isActiveGoal ? '#FFFFFF' : theme.lcdText,
                        }}
                      >
                        <Target className="h-3 w-3" />
                        <span className="hidden sm:inline font-silkscreen text-[9px]">
                          {isActiveGoal ? 'ACTIVE' : 'FOCUS'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onMoveTask(task.id, 'up')}
                        disabled={idx === 0}
                        title="Move Up"
                        className="pixel-btn flex h-7 w-7 items-center justify-center rounded-lg bg-white disabled:opacity-40"
                        style={{ color: theme.lcdText }}
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onMoveTask(task.id, 'down')}
                        disabled={idx === tasks.length - 1}
                        title="Move Down"
                        className="pixel-btn flex h-7 w-7 items-center justify-center rounded-lg bg-white disabled:opacity-40"
                        style={{ color: theme.lcdText }}
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>

                      <button
                        type="button"
                        onClick={() => beginEdit(task)}
                        title="Edit Task"
                        className="pixel-btn flex h-7 w-7 items-center justify-center rounded-lg bg-white"
                        style={{ color: theme.lcdText }}
                      >
                        <Pencil className="h-3 w-3" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteTask(task.id)}
                        title="Delete Task"
                        className="pixel-btn flex h-7 w-7 items-center justify-center rounded-lg bg-white"
                        style={{ color: theme.lcdHighlight }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
