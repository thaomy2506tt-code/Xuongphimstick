const GENRES = {
  tu_tien: {
    sky: ['#03040a', '#0a0b1a', '#1b1026'],
    moon: { core: '#ffd2b3', mid: '#e85d38', edge: '#7c1d13', crater: 'rgba(85, 18, 12, 0.34)', halo: 'rgba(245, 95, 50, 0.28)', cloud: 'rgba(255, 165, 130, 0.14)' },
    ground: ['#1a1f33', '#090b14'], border: '#64748b', accent: '#f97316', grav: 1280,
    quotes: {
      clash: [
        "Đạo hữu, bước qua lằn ranh này là tử lộ!",
        "Tu vi ba ngàn năm của ta, ngươi gánh nổi không?",
        "Hôm nay mượn thủ cấp ngươi tế kiếm!",
        "Tiên lộ tranh phong, kẻ yếu chỉ làm đá lót đường!",
        "Khí tức ngươi hỗn loạn, căn cơ chưa vững rồi!"
      ],
      hurt: [
        "Khụ... Hộ thể tiên cương bị phá rồi?!",
        "Đạo hạnh thâm hậu thật, ta đã xem nhẹ ngươi!",
        "Kinh mạch chấn động... Ngươi tu luyện công pháp gì?!",
        "Hảo tiểu tử! Đủ tư cách khiến bản tôn nghiêm túc!"
      ],
      air: [
        "Đạp mây ngự kiếm, thiên địa mặc ta tung hoành!",
        "Lên cửu trùng thiên phân định sinh tử!",
        "Ngươi ngay cả vạt áo tiên bào của ta cũng khó chạm!",
        "Thân pháp như rồng, ngươi đuổi kịp sao?"
      ],
      skill: [
        "Thiên địa vô cực, vạn pháp quy tông!",
        "Chịu một kích này của bản tôn đi!",
        "Phá toái hư không, thần thông hiện thế!",
        "Linh khí hội tụ, trấn áp bát hoang!",
        "Định thân khóa hồn, ngươi thoát đằng trời!"
      ],
      ulti: [
        "Khai thiên tịch địa, tiễn ngươi vào luân hồi!",
        "Đạo quả của ngươi, hôm nay bản tôn thu nhận!",
        "Thiên kiếp giáng thế, hồn phi phách tán!",
        "Pháp tắc của ta chính là thiên đạo!"
      ],
      ko: [
        "Đạo tâm... sụp đổ hoàn toàn rồi...",
        "Thiên ngoại hữu thiên, ta thua tâm phục khẩu phục!",
        "Tu hành cả đời, lại gục ngã tại đây sao?!"
      ]
    }
  },
  kiem_hiep: {
    sky: ['#03070e', '#091622', '#132a33'],
    moon: { core: '#ffffff', mid: '#cbd5e1', edge: '#475569', crater: 'rgba(51, 65, 85, 0.32)', halo: 'rgba(186, 230, 253, 0.24)', cloud: 'rgba(203, 213, 225, 0.13)' },
    ground: ['#162429', '#070c0f'], border: '#64748b', accent: '#38bdf8', grav: 1320,
    quotes: {
      clash: [
        "Giang hồ đồn đại đã lâu, nay xin được lĩnh giáo!",
        "Kiếm đã rút khỏi vỏ, tất phải thấy máu!",
        "Huynh đài xuất chiêu đi, đừng giữ lại làm gì!",
        "Võ lâm chí tôn chỉ có một, hôm nay định đoạt!",
        "Đao kiếm vô tình, huynh đài bảo trọng!"
      ],
      hurt: [
        "Nội kình bá đạo quá! Tay ta tê dại rồi!",
        "Đa tạ huynh đài nương tay, suýt nữa phế võ công!",
        "Kiếm khí xuyên thấu hộ tâm kính rồi!",
        "Khá lắm! Đỡ được ba thành công lực của tại hạ!"
      ],
      air: [
        "Khinh công đạp tuyết vô ngân, đuổi theo đi!",
        "Trên đỉnh tử cấm thành này, ai mới là vua?",
        "Thử nếm xem mưa ám khí của bổn môn!",
        "Thân nhẹ như yến, kiếm nhanh như chớp!"
      ],
      skill: [
        "Nhất kiếm kinh hồng, phá tan vạn giáp!",
        "Xem tuyệt học trấn phái của tại hạ đây!",
        "Kiếm ý tung hoành, trảm đoạn trường giang!",
        "Chân khí bộc phát, tiếp chiêu đi!",
        "Thiên hạ võ công, duy khoái bất phá!"
      ],
      ulti: [
        "Nhất kiếm đoạn giang hồ, vĩnh biệt huynh đài!",
        "Tuyệt sát chiêu này, ngay cả sư phụ ta cũng chưa từng thấy!",
        "Kiếm hồn hợp nhất, kết thúc ân oán tại đây!",
        "Đắc tội rồi! Hãy nhớ lấy tên của kẻ đánh bại ngươi!"
      ],
      ko: [
        "Tại hạ... cam bái hạ phong!",
        "Giang hồ sóng sau xô sóng trước, ta già thật rồi...",
        "Kiếm gãy người vong, không còn gì hối tiếc!"
      ]
    }
  },
  hien_dai: {
    sky: ['#020512', '#0a1229', '#19163d'],
    moon: { core: '#fef9c3', mid: '#eab308', edge: '#854d0e', crater: 'rgba(113, 63, 18, 0.28)', halo: 'rgba(250, 204, 21, 0.22)', cloud: 'rgba(148, 163, 184, 0.14)' },
    ground: ['#1b2538', '#080c14'], border: '#38bdf8', accent: '#38bdf8', grav: 1350,
    quotes: {
      clash: [
        "Mục tiêu đã khóa, bắt đầu chiến dịch thanh trừng!",
        "Camera tắt hết rồi, không ai cứu được ngươi đâu!",
        "Tốc độ phản xạ của ngươi chậm hơn hệ thống 0.2 giây!",
        "Chào mừng tới khu vực cấm, chuẩn bị ăn đạn!",
        "Đừng chớp mắt, trận này xong trong 10 giây!"
      ],
      hurt: [
        "Cảnh báo: Giáp nano chịu tổn hại 75%!",
        "Hắn né được cả đạn laser tầm gần?!",
        "Máu chảy rồi... Lâu lắm mới gặp đối thủ xứng tầm!",
        "Hệ thống phòng thủ quá tải, chuyển sang chế độ cận chiến!"
      ],
      air: [
        "Bật động cơ phản lực, chiếm điểm cao!",
        "Bám tường né hỏa lực, phản công chớp nhoáng!",
        "Từ trên nóc cao ốc này, ngươi chỉ là bia tập bắn!",
        "Vượt tường âm thanh rồi, bắt kịp không?"
      ],
      skill: [
        "Nạp đầy năng lượng lõi, khai hỏa!",
        "Kích hoạt vũ khí hủy diệt hạng nặng!",
        "Khóa tọa độ chính xác 100%, nổ tung đi!",
        "Xung điện từ quá tải, tê liệt toàn thân!",
        "Chế độ sát thủ kích hoạt: Không để lại dấu vết!"
      ],
      ulti: [
        "San phẳng toàn bộ khu phố này!",
        "Đăng xuất khỏi máy chủ vĩnh viễn đi!",
        "Pháo quỹ đạo đã khóa mục tiêu: Xóa sổ!",
        "Trò chơi kết thúc rồi, tạm biệt!"
      ],
      ko: [
        "Nhiệm vụ... thất bại hoàn toàn...",
        "Tín hiệu sinh tồn đang tắt dần...",
        "Không thể tin nổi... Hắn mạnh hơn cả dữ liệu phân tích!"
      ]
    }
  },
  khong_gian: {
    sky: ['#010108', '#08051f', '#180a33'],
    moon: { core: '#bae6fd', mid: '#4f46e5', edge: '#1e1b4b', crater: 'rgba(30, 27, 75, 0.35)', halo: 'rgba(99, 102, 241, 0.32)', cloud: 'rgba(129, 140, 248, 0.12)' },
    ground: ['#15182e', '#05060d'], border: '#818cf8', accent: '#a855f7', grav: 760,
    quotes: {
      clash: [
        "Xâm nhập vùng cấm liên ngân hà, chuẩn bị bị hủy diệt!",
        "Năng lượng phản vật chất đã đạt mức cực đại!",
        "Giữa vũ trụ bao la này, tiếng hét của ngươi vô nghĩa!",
        "Kích hoạt chiến giáp tinh vân, khai chiến!",
        "Trọng lực ở đây nằm trong lòng bàn tay ta!"
      ],
      hurt: [
        "Cảnh báo đỏ: Lõi năng lượng đang rò rỉ!",
        "Hắn dùng tay không xé rách trường lực lượng tử?!",
        "Áp suất không gian đang nghiền nát giáp của ta!",
        "Thú vị đấy, ngươi mang sức mạnh của một ngôi sao chết!"
      ],
      air: [
        "Trạng thái không trọng lực, tốc độ ánh sáng!",
        "Lướt qua vành đai thiên thạch, tìm ta đi!",
        "Bẻ cong không-thời gian để dịch chuyển!",
        "Trên quỹ đạo này, ta là chúa tể!"
      ],
      skill: [
        "Phóng chùm tia gamma xuyên thủng hành tinh!",
        "Triệu hồi hố đen mini, hút cạn mọi thứ!",
        "Đóng băng về độ không tuyệt đối của vũ trụ!",
        "Mưa thiên thạch giáng xuống!",
        "Đảo lộn chiều không gian!"
      ],
      ulti: [
        "Vụ nổ Big Bang tái hiện: Xóa sổ thiên hà này!",
        "Tan biến vào hư vô vĩnh cửu đi!",
        "Xóa bỏ khái niệm tồn tại của ngươi khỏi vũ trụ!",
        "Siêu tân tinh bùng nổ, kết thúc kỷ nguyên của ngươi!"
      ],
      ko: [
        "Mất hoàn toàn kết nối với trạm chỉ huy...",
        "Bị lực hấp dẫn hố đen nuốt chửng rồi...",
        "Lõi năng lượng sập nguồn... Vũ trụ chìm vào bóng tối..."
      ]
    }
  }
};

let currentGenre = 'tu_tien';
let QUOTES = JSON.parse(JSON.stringify(GENRES.tu_tien.quotes));
let lastSpokenQuote = '';

function randQuote(list) {
  if (!list || list.length === 0) return '';
  if (list.length === 1) return list[0];
  let pick = list[Math.floor(Math.random() * list.length)];
  if (pick === lastSpokenQuote) {
    pick = list[(list.indexOf(pick) + 1) % list.length];
  }
  lastSpokenQuote = pick;
  return pick;
}

function buildMoonSprite(genreKey) {
  const m = GENRES[genreKey].moon;
  const size = 240, r = 92, cx = size / 2, cy = size / 2;
  const off = document.createElement('canvas');
  off.width = size; off.height = size;
  const oc = off.getContext('2d');

  oc.save();
  oc.beginPath(); oc.arc(cx, cy, r, 0, Math.PI * 2); oc.clip();

  const base = oc.createRadialGradient(cx - r * 0.32, cy - r * 0.32, r * 0.08, cx, cy, r);
  base.addColorStop(0, m.core); base.addColorStop(0.58, m.mid); base.addColorStop(1, m.edge);
  oc.fillStyle = base; oc.fillRect(0, 0, size, size);

  const maria = [[-28, -18, 28, 18, 0.3], [22, 16, 34, 22, -0.4], [-12, 32, 24, 14, 0.2], [30, -26, 20, 15, 0.6], [-38, 14, 18, 24, -0.2]];
  oc.fillStyle = m.crater;
  for (const [dx, dy, rx, ry, rot] of maria) {
    oc.beginPath(); oc.ellipse(cx + dx, cy + dy, rx, ry, rot, 0, Math.PI * 2); oc.fill();
  }

  const craters = [[-22, -30, 11], [18, -8, 14], [-8, 14, 9], [34, 24, 8], [-35, 22, 10], [6, -42, 7], [26, -34, 6], [-18, 42, 8], [14, 38, 11], [-44, -6, 7]];
  for (const [dx, dy, cr] of craters) {
    oc.fillStyle = m.crater; oc.beginPath(); oc.arc(cx + dx, cy + dy, cr, 0, Math.PI * 2); oc.fill();
    oc.strokeStyle = 'rgba(255,255,255,0.16)'; oc.lineWidth = 1.4;
    oc.beginPath(); oc.arc(cx + dx - 1, cy + dy - 1, cr, 0.2, Math.PI * 1.15); oc.stroke();
  }

  const shade = oc.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.4, cx, cy, r);
  shade.addColorStop(0, 'rgba(0,0,0,0)'); shade.addColorStop(0.75, 'rgba(0,0,0,0.18)'); shade.addColorStop(1, 'rgba(0,0,0,0.58)');
  oc.fillStyle = shade; oc.fillRect(0, 0, size, size);
  oc.restore();
  return off;
}

let moonSprite = buildMoonSprite('tu_tien');

function applyGenre(genreKey) {
  if (!GENRES[genreKey]) return;
  currentGenre = genreKey; moonSprite = buildMoonSprite(genreKey);
  document.getElementById('genre-select').value = genreKey;
  QUOTES = JSON.parse(JSON.stringify(GENRES[genreKey].quotes));
  if (typeof p1 !== 'undefined') { sayBubble(p1, randQuote(QUOTES.clash), p1.glow, 1.8); sayBubble(p2, randQuote(QUOTES.clash), p2.glow, 1.8); }
}

async function fetchTopicAndBuildScript(rawQuery) {
  const q = rawQuery.trim(); if (!q) return;
  const statusEl = document.getElementById('search-status');
  statusEl.textContent = `⏳ Đang tìm nội dung "${q}" trên mạng...`;
  const low = q.toLowerCase();
  if (low.includes('vũ trụ') || low.includes('không gian') || low.includes('hố đen')) applyGenre('khong_gian');
  else if (low.includes('hiện đại') || low.includes('sát thủ') || low.includes('thành phố')) applyGenre('hien_dai');
  else if (low.includes('kiếm hiệp') || low.includes('võ lâm') || low.includes('giang hồ')) applyGenre('kiem_hiep');
  else if (low.includes('tu tiên') || low.includes('tiên hiệp')) applyGenre('tu_tien');

  try {
    const res = await fetch(`https://vi.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&utf8=&format=json&origin=*`);
    const data = await res.json();
    const hits = (data.query && data.query.search) || [];
    const kws = hits.slice(0, 4).map(h => h.title.replace(/\(.*?\)/g, '').trim()).filter(Boolean);
    const k1 = kws[0] || q, k2 = kws[1] || q;
    QUOTES = {
      clash: [`Hôm nay bàn về ${k1}!`, `Sức mạnh của ${k2} tới đây!`, `Chủ đề ${q}: Bắt đầu!`],
      hurt:  [`Uy lực của ${k1} thật đáng sợ!`, `Không đỡ nổi đòn ${k2}!`, `Quá mạnh rồi!`],
      air:   [`Bay cao như ${k1}!`, `Tốc độ vượt qua ${k2}!`, `Nhìn từ trên cao thật rõ!`],
      skill: [`Giải phóng sức mạnh ${k1}!`, `Triệu hồi ${k2}!`, `Chịu đòn đi!`],
      ulti:  [`Tuyệt kỹ tối thượng: ${k1}!`, `Kết thúc bằng ${k2}!`, `Hết đường lui rồi!`],
      ko:    [`Bại dưới tay ${k1}...`, `Thật không cam tâm!`, `Quá xuất sắc...`]
    };
    statusEl.textContent = `✅ Đã nạp thoại "${q}" (${hits.length} kết quả web)`;
  } catch (err) {
    QUOTES.clash = [`Sức mạnh ${q} xuất kích!`, `Cho ngươi nếm thử ${q}!`];
    QUOTES.skill = [`Tuyệt chiêu ${q}!`, `Bùng nổ ${q}!`];
    QUOTES.ulti  = [`Hủy diệt bằng ${q}!`, `Kết thúc tại đây!`];
    statusEl.textContent = `⚡ Đã tạo thoại theo chủ đề "${q}"`;
  }
  if (typeof p1 !== 'undefined') { sayBubble(p1, randQuote(QUOTES.clash), p1.glow, 2.0); sayBubble(p2, randQuote(QUOTES.skill), p2.glow, 2.0); }
}
