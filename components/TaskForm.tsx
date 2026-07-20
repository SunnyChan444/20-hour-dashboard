"use client";

import { FormEvent, useEffect, useState } from "react";
import type { Task } from "@/types";

type Props = { task?: Task; onClose: () => void; onSave: (draft: Omit<Task, "id" | "archived" | "createdAt" | "updatedAt">) => void };
const categories = ["Study", "Career", "Personal", "Health", "Other"];

export function TaskForm({ task, onClose, onSave }: Props) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [category, setCategory] = useState(task?.category ?? "Study");
  const [hours, setHours] = useState(String(task ? task.targetSeconds / 3600 : 20));
  const [icon, setIcon] = useState(task?.icon ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  useEffect(() => { const close = (event: KeyboardEvent) => event.key === "Escape" && onClose(); window.addEventListener("keydown", close); return () => window.removeEventListener("keydown", close); }, [onClose]);
  const submit = (event: FormEvent) => { event.preventDefault(); const target = Number(hours); if (!title.trim() || !Number.isFinite(target) || target <= 0) return; onSave({ title: title.trim(), category, icon: icon.trim() || undefined, description: description.trim() || undefined, targetSeconds: Math.round(target * 3600) }); onClose(); };
  return <div className="overlay" role="presentation" onMouseDown={onClose}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="task-form-title" onMouseDown={(event) => event.stopPropagation()}>
    <div className="modal-head"><div><p className="eyebrow">{task ? "Refine your goal" : "A little focus goes far"}</p><h2 id="task-form-title">{task ? "Edit task" : "Create a task"}</h2></div><button className="icon-btn" onClick={onClose} aria-label="Close task form">×</button></div>
    <form onSubmit={submit} className="form-grid"><label>Task title<input autoFocus required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Learn Italian" /></label><div className="two-col"><label>Icon / emoji<input value={icon} onChange={(e) => setIcon(e.target.value)} placeholder="Optional" maxLength={4}/></label><label>Target hours<input required type="number" min="0.1" step="0.1" value={hours} onChange={(e) => setHours(e.target.value)} /></label></div><label>Category<select value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label>Description <span className="optional">optional</span><textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What does progress look like?" rows={3}/></label><div className="modal-actions"><button type="button" className="button secondary" onClick={onClose}>Cancel</button><button className="button" type="submit">{task ? "Save changes" : "Add task"}</button></div></form>
  </section></div>;
}
