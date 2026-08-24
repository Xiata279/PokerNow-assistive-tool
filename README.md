# PokerNow Assistive Tool (LuânEm HUD) ♠️

Chào anh em! Đây là một tiện ích mở rộng (Extension) được thiết kế đặc biệt để hỗ trợ anh em khi chơi trên nền tảng **PokerNow**. 
Nếu anh em đang cần một công cụ HUD (Heads-up Display) siêu nhẹ và miễn phí để theo dõi các chỉ số của đối thủ một cách trực tiếp ngay tại bàn, giúp đưa ra quyết định bóp ghẹt đối thủ dễ dàng hơn, thì đây chính là thứ anh em cần tìm!

## 🚀 Tính năng nổi bật
* **Theo dõi chỉ số trực tiếp (HUD):** Hiển thị các thông số sống còn trong poker như VPIP, PFR, 3-Bet, AF... ngay trên avatar của từng người chơi lúc đang ngồi trên bàn cược.
* **Ghi lại lịch sử ván bài (Hand History):** Tự động lưu lại các hand anh em đã chơi để sau này Review xem lại xem mình đánh láo ở đâu hay hero call chuẩn như thế nào.
* **Tùy chỉnh vị trí tự do:** Giao diện tiện ích rất linh hoạt. Anh em có thể bật tắt HUD nhanh gọn lẹ, kéo thả các loại thông số muốn hiển thị lên bàn, và đặc biệt là chỉnh được cả tọa độ (X/Y) để các dòng số liệu không bị đè lên bài.
* **Quản lý xịn xò:** Có đầy đủ tính năng backup, restore database. Xóa dữ liệu cũ, cộng dồn hay bê sang máy khác xài cực dễ.

## 🛠️ Hướng dẫn cài đặt (Dành cho Chrome/Edge/Brave/Cốc Cốc)
Do phiên bản này mình chia sẻ dưới dạng mã nguồn (Source code), nên anh em chịu khó vài thao tác nhỏ rẹt rẹt sau để cài nhé:

1. Tải toàn bộ mã nguồn repo này về máy (Bấm mục mũi tên xổ xuống chỗ **Code** màu xanh lá -> Chọn **Download ZIP** rồi giải nén ra). Hoặc dùng `git clone` nếu rành nhé.
2. Mở trình duyệt anh em đang dùng lên, đi tới trang Quản lý tiện ích (Extensions). Trên Chrome/Brave/Cốc Cốc thì dán cái này vào thanh địa chỉ cho lẹ: `chrome://extensions/`
3. Nhìn sang góc trên cùng bên phải, bật công tắc **"Chế độ dành cho nhà phát triển"** (Developer mode) lên nhé.
4. Một hàng nút mới sẽ hiện ra ở góc trái, anh em bấm vào chữ **"Tải tiện ích đã giải nén"** (Load unpacked).
5. Cuối cùng, tìm và chọn vào thư mục mà anh em vừa giải nén xong (nhớ chọn thẳng cái thư mục mà chui gọn bên trong nó có file `manifest.json` nhé).
6. Bingo! Biểu tượng tiện ích hình quân Bích (LuânEm) đã hiện lên ở trình duyệt rồi. Anh em nhớ bấm "Ghim" (Pin) nó ra ngoài thanh công cụ để bấm cho nhanh.

## 💡 Cách dùng cơ bản (Play & Win)
1. **Bắt đầu:** Vào một bàn chơi trên PokerNow (`pokernow.club`) như bình thường. HUD sẽ đợi chia bài xong là bắt đầu hiện thông số các người chơi, ngay cạnh avt của họ.
2. **Setup thông số:** Click vào hình icon tiện ích ở trình duyệt, một bảng chọn sẽ hiện ra. Ở tab **Bảng điều khiển**:
   * Tick vào ô *Hiển thị HUD* để bật/tắt cái bảng số.
   * Thích xem chỉ số gì thì kéo/thả từ đống *Thống kê chưa dùng* lên trên *Hàng thống kê*.
   * Gõ thử số ở hai ô *Dịch chuyển X / Y* rồi ấn **Đặt** để đưa bộ HUD sang trái sang phải, lên xuống cho khỏi che mất tiền với bài anh em.
3. **Quản lý Data:** Chuyển sang tab **Dữ liệu**:
   * Kiểm tra xem cái tích *Ghi lịch sử ván bài* có bật chưa (Nên bật để nó thu dữ liệu làm vốn về sau).
   * Mấy nút phục hồi, xóa thống kê, sao chép backup,... thì dịch tiếng Việt hết rồi, anh em nhìn là hiểu chức năng liền.

## 🤝 Giao lưu & Đóng góp
Nếu thấy công cụ này bén quá và giúp anh em tăng win rate, bào được nhiều tiền của fish, đừng quên ghé qua [Github của tôi](https://github.com/luanem2709) để nhấn sao (Star), xem thêm thông tin và ủng hộ nếu có thể nha. 

Chúc anh em Good Luck, toàn gặp hit & bóp chít đối thủ! 🏆
