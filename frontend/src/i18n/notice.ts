export const notice = {
  saveSettingsSuccess: ["Settings saved", "Đã lưu cài đặt"],
  saveSettingsError: ["Could not save settings", "Không lưu được cài đặt"],
  loadSettingsError: ["Could not load settings", "Không tải được cài đặt"],
  loginError: ["Could not log in", "Không thể đăng nhập"],
  loadReports: ["Could not load abuse reports", "Không tải được danh sách báo cáo"],
  loadReport: ["Could not load abuse report", "Không tải được báo cáo"],
  updateReport: ["Could not update status", "Không cập nhật được trạng thái"],
  removeReport: ["Could not delete abuse report", "Không xóa được báo cáo"],
  confirmReport: ["Delete abuse report #{id}?", "Xóa báo cáo lạm dụng #{id}?"],
  saveDomain: ["Could not save domain", "Không lưu được tên miền"],
  removeDomain: ["Could not delete domain", "Không xóa được tên miền"],
  confirmDomain: [
    "Delete {name}? This will only work if no mailboxes are using this domain.",
    "Xóa {name}? Chỉ có thể xóa khi không còn hộp thư nào dùng tên miền này.",
  ],
  loadMailboxes: ["Could not load mailboxes", "Không tải được danh sách hộp thư"],
  loadMessages: ["Could not load messages", "Không tải được thư"],
  removeMailbox: ["Could not delete mailbox", "Không xóa được hộp thư"],
  confirmMailbox: [
    "Delete {address}? Messages in this inbox will be removed.",
    "Xóa {address}? Tất cả thư của địa chỉ này sẽ bị xóa.",
  ],
  confirmCleanup: [
    "Delete expired sessions and messages past admin retention? Receiving addresses will be kept.",
    "Xóa phiên hết hạn và thư quá thời hạn lưu trữ? Địa chỉ nhận thư vẫn được giữ.",
  ],
  cleanupDone: [
    "Deleted {messages} old messages and {sessions} expired sessions at {time}.",
    "Đã xóa {messages} thư cũ và {sessions} phiên hết hạn lúc {time}.",
  ],
  deleteAllDone: [
    "Deleted {mailboxes} mailboxes and {messages} messages at {time}.",
    "Đã xóa {mailboxes} hộp thư và {messages} thư lúc {time}.",
  ],
  confirmDeleteAll: [
    'This will permanently delete every mailbox and all messages. Type "{phrase}" to continue.',
    'Thao tác này xóa vĩnh viễn tất cả hộp thư và thư. Nhập "{phrase}" để tiếp tục.',
  ],
  cleanupError: ["Could not run cleanup", "Không chạy được dọn dẹp"],
  deleteAllError: ["Could not delete all mailboxes", "Không xóa được toàn bộ hộp thư"],
  confirmMaintenanceOn: [
    "Enable maintenance mode and pause public mailbox actions?",
    "Bật chế độ bảo trì và tạm dừng thao tác hộp thư công khai?",
  ],
  confirmMaintenanceOff: [
    "Disable maintenance mode and resume public mailbox actions?",
    "Tắt chế độ bảo trì và tiếp tục thao tác hộp thư công khai?",
  ],
  maintenanceOn: ["Maintenance mode enabled.", "Đã bật chế độ bảo trì."],
  maintenanceOff: ["Maintenance mode disabled.", "Đã tắt chế độ bảo trì."],
  maintenanceError: ["Could not update maintenance mode", "Không cập nhật được chế độ bảo trì"],
  cleanupStatsError: ["Could not load cleanup stats", "Không tải được thống kê dọn dẹp"],
} as const;
