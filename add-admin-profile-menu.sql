-- Jalankan query ini di Supabase SQL Editor
-- Tambahkan menu "Profil Saya" untuk role admin

INSERT INTO menu_config (menu_key, role, label, path, is_visible, always_visible, sort_order)
VALUES ('profile', 'admin', 'Profil Saya', '/admin/profile', true, false, 9)
ON CONFLICT (menu_key, role) DO NOTHING;
