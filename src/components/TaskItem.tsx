import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import type { Task } from '../types';

interface Props {
    task: Task;
    index: number;
    toggleTask: (id: string) => void;
    deleteTask: (id: string) => void;
    updateTask: (id: string, content: string) => void;
    autoFocus?: boolean;
}

const TaskItem: React.FC<Props> = ({ task, index, toggleTask, deleteTask, updateTask, autoFocus }) => {
    return (
        <Draggable draggableId={task.id} index={index}>
            {(provided, snapshot) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    className="glass-panel"
                    style={{
                        ...provided.draggableProps.style,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        padding: '1rem',
                        marginBottom: '0.75rem',
                        transform: snapshot.isDragging ? 'scale(1.02)' : 'scale(1)',
                        transition: 'transform 0.2s, box-shadow 0.2s',
                        boxShadow: snapshot.isDragging ? 'var(--shadow-md)' : 'var(--shadow-sm)',
                        border: '1px solid var(--border-color)', // Keep subtle border for definition
                        background: snapshot.isDragging ? 'var(--bg-surface-hover)' : 'var(--bg-surface)'
                    }}
                >
                    {/* Drag Handle - refined */}
                    <div
                        {...provided.dragHandleProps}
                        style={{
                            cursor: 'grab',
                            color: 'var(--text-muted)',
                            display: 'flex',
                            alignItems: 'center',
                            opacity: 0.5
                        }}
                        title="Drag to reorder"
                    >
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                            <circle cx="5" cy="5" r="1.5" />
                            <circle cx="5" cy="11" r="1.5" />
                            <circle cx="11" cy="5" r="1.5" />
                            <circle cx="11" cy="11" r="1.5" />
                        </svg>
                    </div>

                    {/* Custom Checkbox */}
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                        <input
                            type="checkbox"
                            checked={task.completed}
                            onChange={() => toggleTask(task.id)}
                            style={{
                                appearance: 'none',
                                width: '1.25rem',
                                height: '1.25rem',
                                border: '2px solid var(--text-muted)',
                                borderRadius: '50%',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                backgroundColor: task.completed ? 'var(--primary)' : 'transparent',
                                borderColor: task.completed ? 'var(--primary)' : 'var(--text-muted)',
                            }}
                        />
                        {task.completed && (
                            <svg
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="white"
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'none' }}
                            >
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                        )}
                    </div>

                    {/* Content */}
                    <input
                        type="text"
                        value={task.content}
                        onChange={(e) => updateTask(task.id, e.target.value)}
                        style={{
                            flex: 1,
                            border: 'none',
                            background: 'transparent',
                            textDecoration: task.completed ? 'line-through' : 'none',
                            color: task.completed ? 'var(--text-muted)' : 'var(--text-main)',
                            outline: 'none',
                            fontSize: '1rem',
                            fontWeight: 500,
                            fontFamily: 'var(--font-main)',
                            transition: 'color 0.2s',
                        }}
                        autoFocus={autoFocus}
                        placeholder="What needs focus?"
                    />

                    {/* Delete Button - only show on hover or always subtle? Always subtle */}
                    <button
                        onClick={() => deleteTask(task.id)}
                        className="icon-btn"
                        title="Delete task"
                        style={{ color: 'var(--text-muted)', padding: '0.4rem' }}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
            )}
        </Draggable>
    );
};

export default TaskItem;
