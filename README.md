# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    # chart-challange

    Basit bir React + TypeScript + Vite projesi. Bu repoda görselleştirme (chart) bileşenleri ve küçük bir dosya yükleme UI'sı bulunuyor.

    Özet
    - Proje: Vite + React + TypeScript
    - Amaç: Chart görselleştirme ve CSV/xlsx dosya işlemleri

    Önkoşullar
    - Node.js (16 veya üstü önerilir)
    - Git

    Hızlı Başlangıç

    1. Bağımlılıkları yükleyin:

    ```powershell
    npm install
    ```

    2. Geliştirme sunucusunu başlatın:

    ```powershell
    npm run dev
    ```

    3. Üretim için build oluşturma:

    ```powershell
    npm run build
    ```

    Diğer komutlar
    - `npm run preview` — build sonrası sunucu önizlemesi
    - `npm run lint` — ESLint kontrolü

    GitHub için kontrol listesi
    - `.gitignore` içinde `node_modules`, `dist` ve ortam dosyaları (`.env`, `.env.*`) gibi öğeler zaten yer alıyor.
    - Yerel bir `.git` dizini yoksa repoya push etmeden önce `git init` yapmanız gerekir (aşağıda adımlar var).

    Remote (push) için örnek komutlar
    Bu repoyu şu adrese yüklemek istiyorsunuz: `https://github.com/aliemregencer/chart-challange.git`.

    Aşağıdaki PowerShell komutlarını kullanabilirsiniz (adım adım talimatlar dosyanın altında verilmiştir):

    ```powershell
    # 1) Git başlat (eğer yoksa)
    git init
    # 2) Ana dalı oluşturup tüm dosyaları ekle
    git checkout -b main
    git add .
    git commit -m "Initial commit"
    # 3) Uzaktaki repo ekle ve push
    git remote add origin https://github.com/aliemregencer/chart-challange.git
    git push -u origin main
    ```

    İletişim / Lisans
    - Geliştirici: Emre (yerel proje)
    - Lisans: Projeye özel lisans yok — kullanmadan önce lisans ekleyin.

    Notlar
    - `package-lock.json` dosyası repo kökünde mevcut; isterseniz commit edebilirsiniz (varsayılan davranış).
    - Ortam değişkenleri içeren herhangi bir dosyayı `.gitignore`'a eklediğimizden emin olun.

    İyi kodlamalar!
