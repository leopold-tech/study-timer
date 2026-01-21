import { useState } from 'react';
import { DragDropContext, Droppable, type DropResult } from '@hello-pangea/dnd';
import TaskItem from './TaskItem';
import useLocalStorage from '../hooks/useLocalStorage';
import type { Task } from '../types';

// Simple ID generator
const generateId = () => Math.random().toString(36).substring(2, 9);

export default function TaskList() {
    const [tasks, setTasks] = useLocalStorage<Task[]>('monotask-tasks', []);
    const [lastAddedId, setLastAddedId] = useState<string | null>(null);

    const onDragEnd = (result: DropResult) => {
        if (!result.destination) return;

        const sourceIndex = result.source.index;
        const destinationIndex = result.destination.index;

        if (sourceIndex === destinationIndex) return;

        const newTasks = Array.from(tasks);
        const [movedTask] = newTasks.splice(sourceIndex, 1);
        newTasks.splice(destinationIndex, 0, movedTask);

        setTasks(newTasks);
    };

    const addTask = () => {
        const id = generateId();
        const newTask: Task = {
            id,
            content: '',
            completed: false
        };
        setTasks([newTask, ...tasks]);
        setLastAddedId(id);
    };

    const toggleTask = (id: string) => {
        setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    };

    const deleteTask = (id: string) => {
        setTasks(tasks.filter(t => t.id !== id));
    };

    const clearCompleted = () => {
        setTasks(tasks.filter(t => !t.completed));
    };

    const updateTask = (id: string, content: string) => {
        setTasks(tasks.map(t => t.id === id ? { ...t, content } : t));
    };

    const hasCompletedTasks = tasks.some(t => t.completed);

    return (
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem', flex: 1, minHeight: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 0.5rem' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 600, letterSpacing: '0.01em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Focus Tasks
                </h2>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    {hasCompletedTasks && (
                        <button
                            onClick={clearCompleted}
                            className="btn-ghost"
                            style={{ fontSize: '0.85rem' }}
                        >
                            Clear Done
                        </button>
                    )}
                    <button
                        onClick={addTask}
                        className="btn-primary"
                        style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem', borderRadius: 'var(--radius-full)' }}
                    >
                        + Add Task
                    </button>
                </div>
            </div>

            <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="tasks-list">
                    {(provided) => (
                        <div
                            {...provided.droppableProps}
                            ref={provided.innerRef}
                            style={{
                                flex: 1,
                                overflowY: 'auto',
                                paddingBottom: '3rem',
                                minHeight: '150px'
                            }}
                        >
                            {tasks.length === 0 ? (
                                <div style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    height: '100%',
                                    color: 'var(--text-muted)',
                                    marginTop: '1rem',
                                    opacity: 0.6
                                }}>
                                    <div style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.2 }}>✨</div>
                                    <p style={{ fontWeight: 500 }}>No tasks right now</p>
                                    <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Add a task to stay focused.</p>
                                </div>
                            ) : (
                                tasks.map((task, index) => (
                                    <TaskItem
                                        key={task.id}
                                        task={task}
                                        index={index}
                                        toggleTask={toggleTask}
                                        deleteTask={deleteTask}
                                        updateTask={updateTask}
                                        autoFocus={task.id === lastAddedId}
                                    />
                                ))
                            )}
                            {provided.placeholder}
                        </div>
                    )}
                </Droppable>
            </DragDropContext>
        </div>
    );
}
