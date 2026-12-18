export const validation = {
  siteNameRequired: ["Site name is required", "Vui lòng nhập tên trang web"],
  siteNameLimit: [
    "Site name must be 80 characters or fewer",
    "Tên trang web không được quá 80 ký tự",
  ],
  siteTitleRequired: ["Site title is required", "Vui lòng nhập tiêu đề trang web"],
  siteTitleLimit: [
    "Site title must be 120 characters or fewer",
    "Tiêu đề trang web không được quá 120 ký tự",
  ],
  headingRequired: ["Hero heading is required", "Vui lòng nhập tiêu đề chính"],
  headingLimit: [
    "Hero heading must be 120 characters or fewer",
    "Tiêu đề chính không được quá 120 ký tự",
  ],
  subheadingRequired: ["Hero subheading is required", "Vui lòng nhập phụ đề"],
  subheadingLimit: [
    "Hero subheading must be 180 characters or fewer",
    "Phụ đề không được quá 180 ký tự",
  ],
  descriptionRequired: ["Meta description is required", "Vui lòng nhập mô tả SEO"],
  descriptionLimit: [
    "Meta description must be 300 characters or fewer",
    "Mô tả SEO không được quá 300 ký tự",
  ],
  keywordsRequired: ["Meta keywords are required", "Vui lòng nhập từ khóa SEO"],
  keywordsLimit: [
    "Meta keywords must be 300 characters or fewer",
    "Từ khóa SEO không được quá 300 ký tự",
  ],
  authorRequired: ["Meta author is required", "Vui lòng nhập tên tác giả"],
  authorLimit: [
    "Meta author must be 80 characters or fewer",
    "Tên tác giả không được quá 80 ký tự",
  ],
  urlLimit: [
    "Developer URL must be 2048 characters or fewer",
    "URL nhà phát triển không được quá 2.048 ký tự",
  ],
  invalidUrl: [
    "Developer URL must be a valid HTTP or HTTPS URL",
    "URL nhà phát triển phải là địa chỉ HTTP hoặc HTTPS hợp lệ",
  ],
  invalidSupportEmail: ["Support email must be valid", "Email hỗ trợ không hợp lệ"],
  positiveExpiry: [
    "Mailbox expiry must be a positive integer",
    "Thời hạn phiên phải là số nguyên dương",
  ],
  positiveMessageLimit: [
    "Max mailbox messages must be a positive integer",
    "Số thư tối đa phải là số nguyên dương",
  ],
  randomMin: [
    "Random local part min length must be at least 3",
    "Độ dài tối thiểu của tên ngẫu nhiên phải từ 3 ký tự",
  ],
  randomMax: [
    "Random local part max length must be at most 32",
    "Độ dài tối đa của tên ngẫu nhiên không được quá 32 ký tự",
  ],
  randomRange: [
    "Random local part min length must be less than or equal to max length",
    "Độ dài tối thiểu không được lớn hơn độ dài tối đa",
  ],
  retentionRange: [
    "Admin message retention days must be an integer between 1 and 365",
    "Số ngày lưu thư phải là số nguyên từ 1 đến 365",
  ],
  cleanupRange: [
    "Cleanup interval must be an integer between 30 and 86,400 seconds",
    "Chu kỳ dọn dẹp phải là số nguyên từ 30 đến 86.400 giây",
  ],
  maintenanceRequired: ["Maintenance message is required", "Vui lòng nhập thông báo bảo trì"],
  maintenanceLimit: [
    "Maintenance message must be 240 characters or fewer",
    "Thông báo bảo trì không được quá 240 ký tự",
  ],
  reservedLimit: [
    "Reserved usernames cannot exceed 64 entries",
    "Danh sách tên dành riêng không được quá 64 mục",
  ],
  reservedCharacters: [
    "Reserved usernames can only contain letters, numbers, dots, underscores, and hyphens",
    "Tên dành riêng chỉ được chứa chữ cái, chữ số, dấu chấm, gạch dưới và gạch nối",
  ],
  domainRequired: ["Domain name is required", "Vui lòng nhập tên miền"],
  invalidDomain: [
    "Enter a valid domain, for example mailbox.one",
    "Nhập tên miền hợp lệ, ví dụ mailbox.one",
  ],
  invalidEmail: [
    "Enter a valid email address or leave it blank.",
    "Nhập địa chỉ email hợp lệ hoặc để trống.",
  ],
  messageLength: ["Message must be at least 10 characters.", "Nội dung phải có ít nhất 10 ký tự."],
} as const;
