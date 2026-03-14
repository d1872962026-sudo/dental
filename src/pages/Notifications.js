/**
 * ============================================================
 * NOTIFICATIONS PAGE — src/pages/Notifications.js
 * Phase 12: Notification center
 * ============================================================
 */

import { getNotifications, markAsRead,
         markAllAsRead, deleteNotification,
         createNotification }      from '../services/notificationService.js';
import { showToast }               from '../utils/toast.js';
import { t, getLang } from '../utils/i18n.js';
import { formatDate }              from '../utils/helpers.js';
import { updateNotifBadge }        from '../components/Sidebar.js';
import { showNotifDot }            from '../components/Topbar.js';

export async function render(container) {
  container.innerHTML = `
    <div>
      <div class="page-header">
        <div class="page-title-wrap">
          <h1 class="page-title">Notifications</h1>
          <p class="page-subtitle">System alerts and reminders</p>
        </div>
        <div style="display:flex;gap:10px;">
          <button class="btn btn-outline btn-sm" id="mark-all-btn">
            ✓ Mark All Read
          </button>
          <button class="btn btn-accent btn-sm" id="demo-notif-btn">
            + Add Demo Notification
          </button>
        </div>
      </div>

      <div id="notif-list">
        <div class="loading-screen"><div class="spinner spinner-lg"></div></div>
      </div>
    </div>
  `;

  await loadNotifications();

  document.getElementById('mark-all-btn').addEventListener('click', async () => {
    await markAllAsRead();
    updateNotifBadge(0);
    showNotifDot(false);
    await loadNotifications();
    showToast('All notifications marked as read.', 'success');
  });

  document.getElementById('demo-notif-btn').addEventListener('click', async () => {
    const demos = [
      { type: 'appointment', title: 'Upcoming Appointment',
        message: 'Patient John Doe has an appointment tomorrow at 10:00 AM.' },
      { type: 'invoice', title: 'Unpaid Invoice',
        message: 'Invoice for Sarah Smith ($450) is 7 days overdue.' },
      { type: 'patient', title: 'New Patient Registered',
        message: 'Michael Johnson was added to the patient database.' },
      { type: 'system', title: 'System Reminder',
        message: 'Monthly backup is scheduled for tonight.' },
    ];
    const demo = demos[Math.floor(Math.random() * demos.length)];
    await createNotification(demo);
    await loadNotifications();
    showToast('Demo notification created.', 'info');
  });
}

async function loadNotifications() {
  const el = document.getElementById('notif-list');
  try {
    const notifs = await getNotifications();

    if (!notifs.length) {
      el.innerHTML = `
        <div class="empty-state" style="background:var(--white);border:1px solid var(--border);
             border-radius:var(--radius-xl);">
          <div class="empty-state-icon">🔔</div>
          <div class="empty-state-title">No notifications</div>
          <div class="empty-state-desc">
            You're all caught up! Notifications about appointments,
            invoices and new patients will appear here.
          </div>
        </div>`;
      return;
    }

    // Update badge
    const unread = notifs.filter(n => !n.read).length;
    updateNotifBadge(unread);
    showNotifDot(unread > 0);

    el.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${notifs.map(n => {
          const icon = { appointment:'📅', invoice:'💰', patient:'👥', system:'⚙️' }[n.type] || '🔔';
          const color = { appointment:'var(--navy-400)', invoice:'var(--rose-500)',
                          patient:'var(--teal-500)', system:'var(--amber-500)' }[n.type] || 'var(--slate-400)';
          return `
            <div style="
              display:flex;align-items:flex-start;gap:14px;
              padding:16px 20px;background:${n.read ? 'var(--white)' : 'var(--navy-50)'};
              border:1px solid ${n.read ? 'var(--border)' : 'var(--navy-100)'};
              border-left:4px solid ${n.read ? 'var(--border)' : color};
              border-radius:var(--radius-xl);
              transition:all .15s;">
              <div style="
                font-size:22px;width:40px;height:40px;
                border-radius:var(--radius-lg);
                background:${n.read ? 'var(--slate-100)' : 'var(--white)'};
                display:flex;align-items:center;justify-content:center;
                flex-shrink:0;box-shadow:var(--shadow-xs);">
                ${icon}
              </div>
              <div style="flex:1;min-width:0;">
                <div style="
                  font-size:var(--size-sm);font-weight:${n.read ? '500' : '700'};
                  color:var(--text-primary);margin-bottom:3px;">
                  ${n.title}
                </div>
                <div style="font-size:var(--size-sm);color:var(--text-secondary);line-height:1.5;">
                  ${n.message}
                </div>
                <div style="font-size:var(--size-xs);color:var(--text-muted);margin-top:6px;">
                  ${formatDate(n.createdAt, { month:'short', day:'numeric',
                    hour:'numeric', minute:'2-digit' })}
                  ${!n.read ? ' · <strong style="color:var(--navy-600);">Unread</strong>' : ''}
                </div>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;flex-shrink:0;">
                ${!n.read ? `
                  <button onclick="window._markRead('${n.id}')"
                    class="btn btn-xs btn-outline" style="white-space:nowrap;">
                    ✓ Read
                  </button>` : ''}
                <button onclick="window._deleteNotif('${n.id}')"
                  class="btn btn-xs btn-ghost" style="color:var(--text-muted);">
                  Delete
                </button>
              </div>
            </div>`;
        }).join('')}
      </div>
    `;

    window._markRead = async (id) => {
      await markAsRead(id);
      await loadNotifications();
    };

    window._deleteNotif = async (id) => {
      await deleteNotification(id);
      await loadNotifications();
      showToast('Notification deleted.', 'info');
    };

  } catch (err) {
    el.innerHTML = `<div class="empty-state">
      <div class="empty-state-icon">⚠️</div>
      <div class="empty-state-title">Could not load notifications</div>
      <div class="empty-state-desc">${err.message}</div>
    </div>`;
  }
}
