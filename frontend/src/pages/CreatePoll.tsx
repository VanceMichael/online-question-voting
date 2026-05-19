import { useState } from "react";
import { useNavigate } from "react-router-dom";
import * as api from "../api/client";

export default function CreatePoll() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [options, setOptions] = useState<string[]>(["", ""]);
  const [err, setErr] = useState("");

  const addOption = () => {
    if (options.length < 10) setOptions([...options, ""]);
  };
  const removeOption = (idx: number) => {
    if (options.length > 2) setOptions(options.filter((_, i) => i !== idx));
  };
  const updateOption = (idx: number, v: string) => {
    setOptions(options.map((o, i) => (i === idx ? v : o)));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = options.map(o => o.trim()).filter(Boolean);
    if (cleaned.length < 2) {
      setErr("至少需要 2 个选项");
      return;
    }
    try {
      const res = await api.createPoll({
        title,
        description: description || undefined,
        options: cleaned,
        deadline: deadline || null,
      });
      navigate(`/poll/${res.short_id}`);
    } catch (ex: any) {
      setErr(ex.message || "创建失败");
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white rounded-xl shadow p-6">
      <h1 className="text-xl font-semibold mb-4">发起新投票</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">标题 *</label>
          <input className="w-full border rounded px-3 py-2" value={title} onChange={e => setTitle(e.target.value)} required maxLength={255} />
        </div>
        <div>
          <label className="block text-sm mb-1">描述</label>
          <textarea className="w-full border rounded px-3 py-2" rows={3} value={description} onChange={e => setDescription(e.target.value)} maxLength={2000} />
        </div>
        <div>
          <label className="block text-sm mb-1">截止时间（可选，留空表示永不过期）</label>
          <input type="datetime-local" className="w-full border rounded px-3 py-2" value={deadline} onChange={e => setDeadline(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm mb-1">选项 *（2~10 个）</label>
          {options.map((opt, i) => (
            <div key={i} className="flex gap-2 mb-2">
              <input
                className="flex-1 border rounded px-3 py-2"
                value={opt}
                onChange={e => updateOption(i, e.target.value)}
                placeholder={`选项 ${i + 1}`}
                maxLength={500}
              />
              <button type="button" onClick={() => removeOption(i)} className="text-red-500 px-2" disabled={options.length <= 2}>×</button>
            </div>
          ))}
          <button type="button" onClick={addOption} disabled={options.length >= 10} className="text-blue-600 text-sm">+ 添加选项</button>
        </div>
        {err && <div className="text-red-500 text-sm">{err}</div>}
        <button className="w-full bg-blue-600 text-white rounded py-2 hover:bg-blue-700">创建投票</button>
      </form>
    </div>
  );
}
