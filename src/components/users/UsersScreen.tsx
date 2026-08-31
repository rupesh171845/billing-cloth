import React, { useState } from 'react';
import {
  Users,
  UserCheck,
  Plus,
  Shield,
  KeyRound,
  Trash2,
  Check,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { User } from '../../types';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';

export const UsersScreen: React.FC = () => {
  const { users, currentUser, setCurrentUser, addUser, deleteUser, showToast } = useApp();

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState<'admin' | 'cashier' | 'manager'>('cashier');
  const [pin, setPin] = useState('');

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addUser({
      name: name.trim(),
      role,
      pin: pin.trim() || undefined,
    });

    setName('');
    setPin('');
    setAddModalOpen(false);
  };

  const handleSwitchUser = (u: User) => {
    setCurrentUser(u);
    showToast(`Active cashier switched to ${u.name}`, 'info');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl mx-auto overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
            Staff & Cashier Management
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Configure counter billing operators, store managers, and system administrators.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Staff Member</span>
        </button>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {users.map((u) => {
          const isActive = u.id === currentUser.id;

          return (
            <div
              key={u.id}
              className={`p-5 rounded-3xl border transition-all space-y-4 ${
                isActive
                  ? 'bg-indigo-50/50 border-indigo-500 shadow-md ring-2 ring-indigo-500/20'
                  : 'bg-white border-neutral-200 shadow-xs'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-neutral-900 text-white flex items-center justify-center font-black text-base">
                    {u.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-neutral-900">{u.name}</h4>
                    <span className="text-[11px] text-neutral-400 font-mono">ID: {u.id}</span>
                  </div>
                </div>

                <Badge
                  variant={
                    u.role === 'admin' ? 'primary' : u.role === 'manager' ? 'warning' : 'neutral'
                  }
                  size="sm"
                >
                  {u.role.toUpperCase()}
                </Badge>
              </div>

              <div className="text-xs text-neutral-600 space-y-1">
                <div className="flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-neutral-400" />
                  <span>PIN Protection: {u.pin ? '•••• (Configured)' : 'None'}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between">
                {isActive ? (
                  <span className="flex items-center gap-1.5 text-xs font-bold text-indigo-700 bg-indigo-100/70 px-2.5 py-1 rounded-xl">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Logged In (Active)</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSwitchUser(u)}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline"
                  >
                    Switch to this User
                  </button>
                )}

                {users.length > 1 && !isActive && (
                  <button
                    type="button"
                    onClick={() => deleteUser(u.id)}
                    className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Delete User"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add User Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Staff Operator"
        subtitle="Register new billing counter cashier or manager"
        maxWidth="md"
      >
        <form onSubmit={handleAddUser} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
              Staff Full Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Ramesh Patel"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-neutral-300 focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
                Role Permission
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-neutral-300 focus:outline-hidden bg-white"
              >
                <option value="cashier">Cashier (POS Only)</option>
                <option value="manager">Manager (Inventory & Reports)</option>
                <option value="admin">Administrator (Full Access)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider mb-1">
                4-Digit Login PIN
              </label>
              <input
                type="password"
                maxLength={4}
                placeholder="1234"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full text-xs font-mono px-3 py-2 rounded-xl border border-neutral-300 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-neutral-100">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-neutral-300 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs"
            >
              <Check className="w-4 h-4" />
              <span>Save Staff Member</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
