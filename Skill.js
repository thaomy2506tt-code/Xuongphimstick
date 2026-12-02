const WEAPON_TYPES = ['sword', 'spear', 'gun', 'staff', 'scythe'];

const RAW_SKILLS_100 = [
  [1,"Trảm Không","slash","#38bdf8","sword",true],[2,"Bạo Kích Điểm Yếu","crit","#ef4444","scythe",false],[3,"Liên Hoàn Cước","rush","#f97316","staff",false],
  [4,"Xuyên Giáp","pierce","#eab308","spear",false],[5,"Chấn Động Lực","shockwave","#a855f7","staff",true],[6,"Vũ Khí Biến Hình","weapon","#06b6d4","scythe",false],
  [7,"Thân Thể Sắt Đá","buff","#94a3b8","staff",false],[8,"Hấp Thụ Động Năng","kinetic","#c084fc","spear",false],[9,"Ảnh Kiếm","phantom","#38bdf8","sword",true],
  [10,"Cuồng Nộ","berserk","#dc2626","scythe",false],[11,"Hỏa Ngục","fire","#f97316","scythe",true],[12,"Đóng Băng Tuyệt Đối","ice","#67e8f9","staff",true],
  [13,"Lôi Thần Giáng Thế","thunder","#38bdf8","spear",true],[14,"Điều Khiển Trọng Lực","gravity","#8b5cf6","staff",true],[15,"Địa Chấn","earth","#d97706","staff",true],
  [16,"Thủy Lao","water","#0284c7","spear",false],[17,"Phong Bạo","wind","#34d399","sword",true],[18,"Quang Kích","beam","#fef08a","gun",true],
  [19,"Ám Ảnh Thôn Phệ","shadow","#6b21a8","scythe",true],[20,"Mộc Độn Sinh Trưởng","nature","#22c55e","staff",false],[21,"Dịch Chuyển Tức Thời","teleport","#2dd4bf","sword",false],
  [22,"Ngưng Đọng Thời Gian","timestop","#10b981","staff",true],[23,"Tua Ngược Thời Gian","rewind","#34d399","staff",false],[24,"Không Gian Lưu Trữ","gate","#f59e0b","sword",false],
  [25,"Cắt Đứt Không Gian","spatial_ulti","#f43f5e","sword",true],[26,"Hoán Đổi Vị Trí","swap","#38bdf8","spear",false],[27,"Gia Tốc Thời Gian","accel","#a3e635","sword",false],
  [28,"Cổng Dịch Chuyển","portal","#fb923c","gun",false],[29,"Lồng Giam Không Gian","cage","#ec4899","staff",false],[30,"Nhìn Thấy Tương Lai","foresight","#60a5fa","sword",false],
  [31,"Thao Túng Ký Ức","mind","#c084fc","staff",false],[32,"Ảo Giác Ngũ Quan","illusion","#e879f9","scythe",false],[33,"Đọc Suy Nghĩ","mind","#818cf8","staff",false],
  [34,"Mệnh Lệnh Tuyệt Đối","command","#f43f5e","spear",true],[35,"Áp Lực Tinh Thần Haki","haki","#991b1b","sword",true],[36,"Thôi Miên Giấc Ngủ","sleep","#a78bfa","staff",false],
  [37,"Chuyển Đổi Cảm Xúc","mind","#fb7185","scythe",false],[38,"Phân Tách Ý Thức","accel","#38bdf8","gun",false],[39,"Nhập Hồn","shadow","#7e22ce","scythe",false],
  [40,"Tường Thành Tinh Thần","shield","#60a5fa","staff",false],[41,"Triệu Hồi Bóng Ma","summon","#6b21a8","scythe",false],[42,"Khế Ước Linh Thú","summon","#f97316","spear",false],
  [43,"Tạo Vật Từ Hư Không","weapon","#38bdf8","gun",false],[44,"Phân Thân Chi Thuật","clone","#22d3ee","sword",false],[45,"Điều Khiển Rối","bind","#e2e8f0","staff",false],
  [46,"Triệu Hồi Vũ Khí Vô Hạn","gate_ulti","#facc15","sword",true],[47,"Gọi Hồn","summon","#4ade80","scythe",false],[48,"Tạo Golem","earth","#78716c","staff",false],
  [49,"Ký Sinh Côn Trùng","poison","#84cc16","gun",false],[50,"Vẽ Thành Sự Thật","creation","#f472b6","staff",true],[51,"Thẩm Định","buff","#38bdf8","gun",false],
  [52,"Sao Chép Kỹ Năng","copy","#a855f7","sword",false],[53,"Đánh Cắp Năng Lực","steal","#ec4899","scythe",false],[54,"Thôn Phệ Tiến Hóa","shadow","#7c3aed","scythe",false],
  [55,"Dung Hợp","fusion","#f59e0b","spear",true],[56,"Vô Hiệu Hóa","nullify","#94a3b8","staff",false],[57,"Phản Đòn Toàn Phần","counter","#3b82f6","sword",false],
  [58,"Chuyển Hóa Vật Chất","earth","#eab308","gun",false],[59,"Thích Nghi Tuyệt Đối","buff","#10b981","spear",false],[60,"Giới Hạn Bứt Phá","berserk","#ef4444","sword",true],
  [61,"Siêu Tái Tạo","heal","#4ade80","staff",false],[62,"Chữa Lành Diện Rộng","heal","#22c55e","staff",false],[63,"Hồi Sinh","heal","#fef08a","staff",false],
  [64,"Cường Hóa Chỉ Số","buff","#f97316","spear",false],[65,"Giải Trừ Bùa Chú","heal","#67e8f9","staff",false],[66,"Chia Sẻ Sát Thương","shield","#fb7185","spear",false],
  [67,"Truyền Năng Lượng","beam","#38bdf8","gun",true],[68,"Khiên Bảo Hộ Tuyệt Đối","shield","#facc15","spear",false],[69,"Tăng Vận May","buff","#fde047","gun",false],
  [70,"Hồi Phục Thể Lực","heal","#34d399","staff",false],[71,"Tàng Hình Tuyệt Đối","stealth","#94a3b8","scythe",false],[72,"Bước Chân Không Tiếng","rush","#cbd5e1","sword",false],
  [73,"Độn Thổ Xuyên Vật Thể","phase","#a78bfa","spear",false],[74,"Thị Giác Ma Lực","crit","#f43f5e","gun",false],[75,"Phi Hành","fly","#38bdf8","spear",false],
  [76,"Hòa Mình Bóng Tối","teleport","#4c1d95","scythe",false],[77,"Xóa Dấu Vết","stealth","#64748b","scythe",false],[78,"Thiên Lý Nhãn","beam","#fbbf24","gun",true],
  [79,"Định Vị Mục Tiêu","crit","#ef4444","gun",false],[80,"Bám Tường Đi Trên Nước","wallcling","#22d3ee","sword",false],[81,"Chế Tạo Độc Dược","poison","#84cc16","gun",false],
  [82,"Nguyền Rủa Suy Yếu","curse","#9333ea","scythe",false],[83,"Ăn Mòn Vật Chất","poison","#a3e635","gun",false],[84,"Phong Ấn Kỹ Năng","cage","#f43f5e","staff",false],
  [85,"Hút Sinh Lực","drain","#be123c","scythe",false],[86,"Trói Buộc Bóng Tối","bind","#6b21a8","scythe",false],[87,"Gây Mù & Điếc","curse","#475569","gun",false],
  [88,"Bệnh Dịch Lan Truyền","poison","#65a30d","scythe",false],[89,"Đảo Ngược Điều Khiển","curse","#e879f9","staff",false],[90,"Vòng Lặp Đau Đớn","curse","#dc2626","scythe",false],
  [91,"Lãnh Địa Độc Quyền","domain_ulti","#e11d48","sword",true],[92,"Khế Ước Ràng Buộc","berserk","#b91c1c","scythe",false],[93,"Bất Tử Điều Kiện","heal","#facc15","staff",false],
  [94,"Thao Túng Xác Suất","crit","#34d399","gun",false],[95,"Vùng Cấm Bạo Lực","cage","#60a5fa","staff",false],[96,"Lưu Điểm Hồi Sinh","rewind","#2dd4bf","staff",false],
  [97,"Cân Bằng Tuyệt Đối","nullify","#cbd5e1","sword",false],[98,"Sổ Tử Thần","death","#991b1b","scythe",true],[99,"Xóa Bỏ Khái Niệm","erasure_ulti","#ffffff","scythe",true],
  [100,"Thức Tỉnh Tối Thượng","awakening_ulti","#fde047","sword",true]
];

const SKILLS_100 = RAW_SKILLS_100.map(([id, name, arch, color, weapon, fullscreen]) => ({
  id, name, arch, color, weapon, fullscreen
}));
const ULTIMATE_IDS = [91, 46, 100, 25, 99];

function pickRandom10Skills() {
  return [...SKILLS_100].sort(() => Math.random() - 0.5).slice(0, 10);
}
