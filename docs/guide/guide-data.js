// Configra user guide. {IP} is replaced with the address typed at the top of the page.
window.GUIDE_SNIPPETS = {
  'Cisco IOS / IOS-XE': `configure terminal
 archive
  log config
   logging enable
   logging size 500
   notify syslog contenttype plaintext
   hidekeys
 exit
 exit
 login on-success log
 login on-failure log
 service timestamps log datetime msec localtime
 logging trap informational
 logging host {IP}
end
write memory`,
  'Huawei VRP': `system-view
info-center enable
info-center loghost {IP}
info-center source SHELL channel loghost log state on level informational
info-center source default channel loghost log level informational
return
save`,
  'HP / H3C Comware': `system-view
info-center enable
info-center loghost {IP}
# Comware V5 (old HP A-series / 3Com / H3C):
info-center source default channel loghost log level informational
# Comware V7 (HP 5130/5510/5940, FlexFabric) - use this one instead:
# info-center source default loghost level informational
return
save force`,
  'Aruba / ProCurve / AOS-CX': `configure terminal
logging {IP}
logging severity info
! AOS-CX (log every config change):
! logging {IP} include-auditable-events
write memory`,
  'Juniper Junos': `configure
set system syslog host {IP} any notice
set system syslog host {IP} interactive-commands any
set system syslog host {IP} authorization info
commit and-quit`,
  'FortiGate': `config log syslogd setting
    set status enable
    set server "{IP}"
    set port 514
    set mode udp
end
config log syslogd filter
    set severity information
end
config log eventfilter
    set system enable
end`,
  'MikroTik RouterOS': `/system logging action add name=configra target=remote remote={IP} remote-port=514 bsd-syslog=yes
/system logging add topics=system,info action=configra
/system logging add topics=account action=configra
/system logging add topics=critical action=configra`,
  'TP-Link JetStream': `configure
logging host index 1 {IP} 6
end
copy running-config startup-config
! Web UI: Maintenance → Logs → Remote Log → {IP}, severity 6`,
}
window.GUIDE_FW = `netsh advfirewall firewall add rule name="Configra Syslog UDP" dir=in action=allow protocol=UDP localport=514
netsh advfirewall firewall add rule name="Configra Syslog TCP" dir=in action=allow protocol=TCP localport=514
netsh advfirewall firewall add rule name="Configra Web" dir=in action=allow protocol=TCP localport=8000`
window.GUIDE_CSV = `hostname,ip_address,vendor,model,username,password,port,method,backup_policy,tags,group_name
core-sw-01,10.0.1.1,cisco,Catalyst 9300,backup,Secret123,22,ssh,daily,"core,dc",DC-Core
fw-dc-01,10.0.1.254,fortinet,FortiGate 100F,backup,Secret123,22,ssh,daily,firewall,DC-Core
edge-01,192.168.1.1,mikrotik,CCR2004,backup,Secret123,22,ssh,daily,edge,Edge`

window.GUIDE = {
  ru: {
    crumb: 'Документация',
    title: 'Документация Configra',
    lead: 'Всё, что нужно, чтобы поставить Configra, подключить устройства и включить журнал изменений.',
    ip_label: 'IP-адрес вашего сервера Configra (подставится во все команды ниже)',
    copy: 'Копировать', copied: 'Скопировано', toc: 'Содержание', back: 'На сайт', demo: 'Открыть демо',
    help: 'Не нашли ответ? Напишите нам — поможем с установкой.',
    sections: [
      { id: 'req', h: 'Требования', html: `
        <ul>
          <li><b>Система:</b> Windows Server 2016 и новее или Windows 10/11, 64 бит. Подойдёт виртуальная машина.</li>
          <li><b>Ресурсы:</b> 2 ядра, 4 ГБ памяти, 2 ГБ на диске плюс место под копии конфигов (обычно сотни мегабайт на годы).</li>
          <li><b>Сеть до устройств:</b> SSH (TCP 22) или Telnet (TCP 23) с сервера Configra к коммутаторам, маршрутизаторам и межсетевым экранам.</li>
          <li><b>Входящие порты на сервере:</b> 8000/TCP — веб-интерфейс (порт можно сменить при установке), 514/UDP и TCP — syslog от устройств.</li>
          <li><b>Интернет:</b> только исходящий HTTPS к серверу лицензий — для лицензии по ключу. Для закрытых сетей есть лицензия-файл без интернета.</li>
        </ul>` },
      { id: 'install', h: 'Установка', html: `
        <ol>
          <li>Скачайте <code>Configra-Setup-…exe</code> на <a href="../#download">сайте</a> и запустите на сервере от администратора.</li>
          <li>Если Windows покажет «Система Windows защитила ваш компьютер», нажмите <b>«Подробнее» → «Выполнить в любом случае»</b>.</li>
          <li>В мастере выберите язык, примите соглашение, при необходимости смените порт веб-интерфейса и оставьте галочку <b>«Открыть порты в брандмауэре Windows»</b>.</li>
          <li>Configra ставится как служба Windows <b>Configra</b> и запускается сама после перезагрузки сервера. Данные хранятся в <code>C:\\ProgramData\\Configra</code>.</li>
        </ol>
        <p>Тихая установка на много серверов: <code>Configra-Setup-…exe /VERYSILENT /PORT=8000</code></p>` },
      { id: 'first', h: 'Первый запуск', html: `
        <p>После установки откроется браузер с адресом <code>http://имя-сервера:8000</code>. Мастер первого запуска попросит:</p>
        <ol>
          <li>выбрать язык интерфейса (русский, English, Azərbaycanca);</li>
          <li>создать учётную запись администратора — пароль не короче 10 символов, с буквами и цифрами;</li>
          <li>ввести ключ лицензии или пропустить — тогда работает пробный период 30 дней со всеми функциями.</li>
        </ol>
        <p>Рекомендуем сразу включить двухфакторный вход: <b>Настройки → Безопасность входа</b>.</p>` },
      { id: 'license', h: 'Лицензия', html: `
        <h3>По ключу (обычный случай)</h3>
        <p>Откройте <b>Настройки → Лицензия</b>, вставьте ключ вида <code>CFGK-XXXXX-XXXXX-XXXXX-XXXXX</code> и нажмите <b>«Активировать»</b>. Программа проверяет лицензию раз в несколько часов, продление приходит само.</p>
        <p>Если в вашей сети интернет только через прокси — укажите его там же, в «Подключение к серверу лицензий».</p>
        <p>Без связи с сервером лицензий программа работает 30 дней (предупреждения с 7-го дня), потом новые бэкапы встают на паузу до восстановления связи. Данные всегда остаются доступны.</p>
        <h3>Файлом (сервер без интернета)</h3>
        <p>На странице «Лицензия» скопируйте <b>код сервера</b> (вида <code>CFG-XXXX-XXXX-XXXX-XXXX</code>) и пришлите нам. Мы вернём файл <code>.lic</code> — перетащите его на ту же страницу.</p>` },
      { id: 'devices', h: 'Добавление устройств', html: `
        <p>Заведите на устройствах отдельную учётную запись для Configra (например, <code>backup</code>) с правом читать конфигурацию. Этого достаточно для бэкапов.</p>
        <h3>Вручную</h3>
        <p><b>Устройства → Добавить</b>: IP, производитель, логин, пароль, способ подключения (SSH или Telnet). Кнопка <b>«Проверить подключение»</b> сразу покажет, всё ли верно.</p>
        <h3>Списком из CSV</h3>
        <p><b>Устройства → Импорт CSV</b>. Первая строка — заголовки:</p>
        <pre data-block="csv"></pre>
        <p>Значения <code>vendor</code>: cisco, huawei, hpe, aruba, juniper, fortinet, paloalto, mikrotik, extreme, dell, tplink и другие. <code>backup_policy</code>: daily, weekly или manual.</p>
        <h3>Сканером сети</h3>
        <p><b>Сканер сети</b> находит устройства в подсетях и определяет производителя; найденные добавляются в один клик.</p>
        <p>Пароли устройств хранятся в базе в зашифрованном виде. После добавления Configra делает копии по расписанию (по умолчанию каждую ночь) — его можно менять в <b>Настройки → Бэкап</b>.</p>` },
      { id: 'syslog', h: 'Журнал изменений (syslog)', html: `
        <p>Чтобы видеть, <b>кто, когда и что</b> поменял, устройства должны отправлять syslog на сервер Configra. Выполните команды ниже на каждом устройстве — IP уже подставлен из поля вверху страницы.</p>
        <p>Важно: устройство должно быть добавлено в «Устройства» с тем же IP, с которого оно отправляет логи. Если адрес другой, на странице <b>Журнал изменений → Настройка устройств</b> появится предупреждение «Логи приходят с адресов, которых нет в инвентаре» со списком таких адресов.</p>
        <div data-block="snippets"></div>
        <h3>Брандмауэр Windows</h3>
        <p>Если при установке вы сняли галочку про брандмауэр, откройте порты вручную (командная строка от администратора):</p>
        <pre data-block="fw"></pre>
        <p>Проверить приём можно кнопкой <b>«Отправить тестовое событие»</b> в разделе <b>Журнал изменений</b>: через пару секунд оно появится в журнале.</p>` },
      { id: 'notify', h: 'Уведомления', html: `
        <h3>Telegram</h3>
        <ol>
          <li>Напишите <a href="https://t.me/BotFather" target="_blank" rel="noopener">@BotFather</a> команду <code>/newbot</code> и получите <b>токен бота</b>.</li>
          <li>Добавьте бота в нужную группу (или напишите ему сами) и узнайте <b>Chat ID</b>, например через <a href="https://t.me/userinfobot" target="_blank" rel="noopener">@userinfobot</a>. У групп ID начинается с минуса.</li>
          <li>Впишите оба значения в <b>Настройки → Уведомления → Telegram</b> и нажмите «Проверить».</li>
        </ol>
        <p>Бот также отвечает на команды: <code>/find 192.168.1.10</code> — где IP, MAC или имя (свитч, порт, VLAN, Wi-Fi), <code>/report</code> — недельный отчёт сейчас.</p>
        <h3>E-mail, Slack, Discord, вебхуки</h3>
        <p>Там же, в <b>Настройки → Уведомления</b>: для почты нужны SMTP-сервер, порт (обычно 587), логин, пароль и адрес получателя.</p>` },
      { id: 'backup', h: 'Копии самой программы и перенос', html: `
        <ul>
          <li><b>Копия базы</b> делается автоматически каждый день: <b>Настройки → Система</b>. Там же можно сделать копию вручную и скачать её.</li>
          <li><b>Экспорт настроек</b> (устройства, пользователи, уведомления, тема) — <b>Настройки → Система → Экспорт</b>; импорт на новом сервере — там же.</li>
          <li><b>Перенос на другой сервер:</b> поставьте Configra на новом сервере, на шаге «Импорт» мастера установки укажите папку с данными старого сервера — или импортируйте файл экспорта. Лицензию по ключу активируйте заново (на старом сервере место освободим по вашей просьбе).</li>
        </ul>` },
      { id: 'update', h: 'Обновление', html: `
        <p>Скачайте новую версию на <a href="../#download">сайте</a> и запустите установщик поверх. Служба остановится и запустится сама, данные и лицензия сохраняются. Что изменилось — на странице <a href="https://github.com/ATwoit/configra/releases" target="_blank" rel="noopener">релизов</a>.</p>` },
      { id: 'trouble', h: 'Частые проблемы', html: `
        <dl class="qa-list">
          <dt>Страница не открывается после установки</dt>
          <dd>Проверьте службу <b>Configra</b> в <code>services.msc</code> — она должна быть «Выполняется». Если порт занят другой программой, переустановите и выберите другой порт. Для доступа с других компьютеров нужен открытый порт в брандмауэре.</dd>
          <dt>Бэкап: «SSH timeout»</dt>
          <dd>Сервер Configra не достаёт до устройства: проверьте маршрут, ACL на устройстве (разрешён ли SSH с IP сервера) и порт.</dd>
          <dt>Бэкап: «Authentication failed»</dt>
          <dd>Неверный логин или пароль, либо у учётной записи нет прав читать конфигурацию. Проверьте кнопкой «Проверить подключение» в карточке устройства.</dd>
          <dt>Журнал изменений пустой</dt>
          <dd>Устройства не шлют syslog или пакеты не доходят: проверьте команды из раздела выше, порт 514 в брандмауэре и что IP устройства в Configra совпадает с адресом, с которого приходят логи.</dd>
          <dt>Лицензия не активируется</dt>
          <dd>Серверу нужен исходящий HTTPS к серверу лицензий. Если интернет через прокси — укажите его на странице «Лицензия». Для закрытой сети попросите у нас лицензию-файл.</dd>
          <dt>Забыли пароль администратора</dt>
          <dd>Войдите под другим администратором и сбросьте пароль в <b>Настройки → Пользователи</b>. Если администратор один — напишите нам, поможем.</dd>
        </dl>` },
    ],
  },

  en: {
    crumb: 'Documentation',
    title: 'Configra documentation',
    lead: 'Everything you need to install Configra, connect your devices and turn on the change log.',
    ip_label: 'IP address of your Configra server (inserted into every command below)',
    copy: 'Copy', copied: 'Copied', toc: 'Contents', back: 'Back to site', demo: 'Open the demo',
    help: 'Did not find the answer? Write to us — we will help with the setup.',
    sections: [
      { id: 'req', h: 'Requirements', html: `
        <ul>
          <li><b>System:</b> Windows Server 2016 or newer, or Windows 10/11, 64-bit. A virtual machine is fine.</li>
          <li><b>Resources:</b> 2 cores, 4 GB RAM, 2 GB disk plus space for config backups (usually hundreds of MB for years).</li>
          <li><b>Network to devices:</b> SSH (TCP 22) or Telnet (TCP 23) from the Configra server to switches, routers and firewalls.</li>
          <li><b>Incoming ports on the server:</b> 8000/TCP — web interface (can be changed during setup), 514/UDP and TCP — syslog from devices.</li>
          <li><b>Internet:</b> only outgoing HTTPS to the license server, for a key license. Isolated networks get a license file that works offline.</li>
        </ul>` },
      { id: 'install', h: 'Installation', html: `
        <ol>
          <li>Download <code>Configra-Setup-…exe</code> from the <a href="../#download">website</a> and run it on the server as administrator.</li>
          <li>If Windows shows "Windows protected your PC", click <b>More info → Run anyway</b>.</li>
          <li>In the wizard choose the language, accept the agreement, change the web port if needed and keep <b>Open ports in Windows Firewall</b> checked.</li>
          <li>Configra installs as the Windows service <b>Configra</b> and starts by itself after a reboot. Data is kept in <code>C:\\ProgramData\\Configra</code>.</li>
        </ol>
        <p>Silent install on many servers: <code>Configra-Setup-…exe /VERYSILENT /PORT=8000</code></p>` },
      { id: 'first', h: 'First start', html: `
        <p>After installation the browser opens <code>http://server-name:8000</code>. The first-run wizard asks you to:</p>
        <ol>
          <li>choose the interface language (Русский, English, Azərbaycanca);</li>
          <li>create the administrator account — a password of at least 10 characters with letters and digits;</li>
          <li>enter a license key or skip it — then the 30-day trial with every feature is active.</li>
        </ol>
        <p>We recommend turning on two-factor sign-in right away: <b>Settings → Login security</b>.</p>` },
      { id: 'license', h: 'License', html: `
        <h3>With a key (the usual case)</h3>
        <p>Open <b>Settings → License</b>, paste the key <code>CFGK-XXXXX-XXXXX-XXXXX-XXXXX</code> and click <b>Activate</b>. The program checks the license every few hours; renewals arrive by themselves.</p>
        <p>If internet in your network goes through a proxy, enter it on the same page under "Connection to the license server".</p>
        <p>Without contact with the license server the program works for 30 days (warnings from day 7), then new backups pause until the connection is back. Data always stays available.</p>
        <h3>As a file (server without internet)</h3>
        <p>On the License page copy the <b>server code</b> (<code>CFG-XXXX-XXXX-XXXX-XXXX</code>) and send it to us. We return a <code>.lic</code> file — drop it onto the same page.</p>` },
      { id: 'devices', h: 'Adding devices', html: `
        <p>Create a separate account for Configra on your devices (for example <code>backup</code>) that can read the configuration. That is enough for backups.</p>
        <h3>By hand</h3>
        <p><b>Devices → Add</b>: IP, vendor, login, password, access method (SSH or Telnet). <b>Test connection</b> shows right away whether everything is correct.</p>
        <h3>From a CSV list</h3>
        <p><b>Devices → Import CSV</b>. The first line holds the headers:</p>
        <pre data-block="csv"></pre>
        <p><code>vendor</code> values: cisco, huawei, hpe, aruba, juniper, fortinet, paloalto, mikrotik, extreme, dell, tplink and others. <code>backup_policy</code>: daily, weekly or manual.</p>
        <h3>With the network scanner</h3>
        <p>The <b>Network scanner</b> finds devices in your subnets and detects the vendor; found devices are added in one click.</p>
        <p>Device passwords are stored encrypted. After adding, Configra backs up on a schedule (every night by default) — change it in <b>Settings → Backup</b>.</p>` },
      { id: 'syslog', h: 'Change log (syslog)', html: `
        <p>To see <b>who changed what and when</b>, devices must send syslog to the Configra server. Run the commands below on each device — the IP is already taken from the field at the top of the page.</p>
        <p>Important: the device must be added under "Devices" with the same IP it sends logs from. Otherwise <b>Change log → Device setup</b> warns "Logs arrive from addresses that are not in the inventory" and lists those addresses.</p>
        <div data-block="snippets"></div>
        <h3>Windows Firewall</h3>
        <p>If you unchecked the firewall option during setup, open the ports by hand (command prompt as administrator):</p>
        <pre data-block="fw"></pre>
        <p>Check reception with <b>Send test event</b> in <b>Change log</b>: it appears in the log within a few seconds.</p>` },
      { id: 'notify', h: 'Notifications', html: `
        <h3>Telegram</h3>
        <ol>
          <li>Send <code>/newbot</code> to <a href="https://t.me/BotFather" target="_blank" rel="noopener">@BotFather</a> and get the <b>bot token</b>.</li>
          <li>Add the bot to a group (or message it yourself) and find the <b>Chat ID</b>, e.g. with <a href="https://t.me/userinfobot" target="_blank" rel="noopener">@userinfobot</a>. Group IDs start with a minus.</li>
          <li>Enter both values in <b>Settings → Notifications → Telegram</b> and click Test.</li>
        </ol>
        <p>The bot also answers <code>/find 192.168.1.10</code> — where an IP, MAC or name is (switch, port, VLAN, Wi-Fi), and <code>/report</code> — the weekly report now.</p>
        <h3>E-mail, Slack, Discord, webhooks</h3>
        <p>Same place, <b>Settings → Notifications</b>: e-mail needs an SMTP server, port (usually 587), login, password and recipient.</p>` },
      { id: 'backup', h: 'Backups of Configra itself and moving', html: `
        <ul>
          <li>A <b>database copy</b> is made automatically every day: <b>Settings → System</b>. You can also make and download one by hand there.</li>
          <li><b>Settings export</b> (devices, users, notifications, theme) — <b>Settings → System → Export</b>; import on the new server in the same place.</li>
          <li><b>Moving to another server:</b> install Configra on the new server and point the setup wizard's "Import" step to the old server's data folder — or import the export file. Activate the key license again (we release the old seat on request).</li>
        </ul>` },
      { id: 'update', h: 'Updating', html: `
        <p>Download the new version from the <a href="../#download">website</a> and run the installer over the old one. The service stops and starts by itself; data and license stay. What changed is on the <a href="https://github.com/ATwoit/configra/releases" target="_blank" rel="noopener">releases</a> page.</p>` },
      { id: 'trouble', h: 'Common problems', html: `
        <dl class="qa-list">
          <dt>The page does not open after installation</dt>
          <dd>Check the <b>Configra</b> service in <code>services.msc</code> — it must be Running. If the port is used by another program, reinstall and choose another port. Access from other computers needs the port open in the firewall.</dd>
          <dt>Backup: "SSH timeout"</dt>
          <dd>The Configra server cannot reach the device: check routing, the ACL on the device (is SSH allowed from the server IP) and the port.</dd>
          <dt>Backup: "Authentication failed"</dt>
          <dd>Wrong login or password, or the account cannot read the configuration. Check with Test connection on the device card.</dd>
          <dt>The change log is empty</dt>
          <dd>Devices do not send syslog or packets do not arrive: check the commands above, port 514 in the firewall, and that the device IP in Configra matches the address the logs come from.</dd>
          <dt>The license does not activate</dt>
          <dd>The server needs outgoing HTTPS to the license server. If internet goes through a proxy, enter it on the License page. For an isolated network ask us for a license file.</dd>
          <dt>Forgot the administrator password</dt>
          <dd>Sign in as another administrator and reset the password in <b>Settings → Users</b>. If there is only one administrator, write to us and we will help.</dd>
        </dl>` },
    ],
  },

  az: {
    crumb: 'Sənədlər',
    title: 'Configra sənədləri',
    lead: 'Configra-nı quraşdırmaq, cihazları qoşmaq və dəyişiklik jurnalını aktiv etmək üçün lazım olan hər şey.',
    ip_label: 'Configra serverinizin IP ünvanı (aşağıdakı bütün əmrlərə əlavə olunacaq)',
    copy: 'Kopyala', copied: 'Kopyalandı', toc: 'Mündəricat', back: 'Sayta qayıt', demo: 'Demonu aç',
    help: 'Cavabı tapmadınız? Bizə yazın — quraşdırmada kömək edəcəyik.',
    sections: [
      { id: 'req', h: 'Tələblər', html: `
        <ul>
          <li><b>Sistem:</b> Windows Server 2016 və daha yeni və ya Windows 10/11, 64 bit. Virtual maşın da uyğundur.</li>
          <li><b>Resurslar:</b> 2 nüvə, 4 GB yaddaş, diskdə 2 GB və konfiq nüsxələri üçün yer (adətən illər üçün yüzlərlə MB).</li>
          <li><b>Cihazlara şəbəkə:</b> Configra serverindən svitç, router və firewall-lara SSH (TCP 22) və ya Telnet (TCP 23).</li>
          <li><b>Serverdə daxil olan portlar:</b> 8000/TCP — veb interfeys (quraşdırmada dəyişmək olar), 514/UDP və TCP — cihazlardan syslog.</li>
          <li><b>İnternet:</b> açarlı lisenziya üçün yalnız lisenziya serverinə çıxan HTTPS. Qapalı şəbəkələr üçün internetsiz işləyən lisenziya faylı var.</li>
        </ul>` },
      { id: 'install', h: 'Quraşdırma', html: `
        <ol>
          <li><code>Configra-Setup-…exe</code> faylını <a href="../#download">saytdan</a> yükləyin və serverdə administrator kimi işə salın.</li>
          <li>Windows «Windows kompüterinizi qorudu» göstərsə, <b>«Ətraflı» → «Hər halda icra et»</b> basın.</li>
          <li>Ustada dili seçin, razılaşmanı qəbul edin, lazım olsa veb portu dəyişin və <b>«Windows brandmauerində portları aç»</b> işarəsini saxlayın.</li>
          <li>Configra <b>Configra</b> adlı Windows xidməti kimi quraşdırılır və server yenidən başladıqda özü işə düşür. Məlumatlar <code>C:\\ProgramData\\Configra</code> qovluğunda saxlanılır.</li>
        </ol>
        <p>Çox serverə səssiz quraşdırma: <code>Configra-Setup-…exe /VERYSILENT /PORT=8000</code></p>` },
      { id: 'first', h: 'İlk işə salma', html: `
        <p>Quraşdırmadan sonra brauzerdə <code>http://server-adı:8000</code> açılır. İlk işə salma ustası sizdən:</p>
        <ol>
          <li>interfeys dilini seçməyi (Русский, English, Azərbaycanca);</li>
          <li>administrator hesabı yaratmağı — hərf və rəqəmlərdən ibarət ən azı 10 simvolluq şifrə;</li>
          <li>lisenziya açarını daxil etməyi və ya keçməyi istəyir — onda bütün funksiyalarla 30 günlük sınaq işləyir.</li>
        </ol>
        <p>İki faktorlu girişi dərhal aktiv etməyi tövsiyə edirik: <b>Tənzimləmələr → Giriş təhlükəsizliyi</b>.</p>` },
      { id: 'license', h: 'Lisenziya', html: `
        <h3>Açarla (adi hal)</h3>
        <p><b>Tənzimləmələr → Lisenziya</b> bölməsini açın, <code>CFGK-XXXXX-XXXXX-XXXXX-XXXXX</code> açarını yapışdırın və <b>«Aktivləşdir»</b> basın. Proqram lisenziyanı bir neçə saatdan bir yoxlayır, uzatma özü gəlir.</p>
        <p>Şəbəkənizdə internet yalnız proksi ilədirsə, onu həmin səhifədə «Lisenziya serverinə qoşulma» bölməsində göstərin.</p>
        <p>Lisenziya serveri ilə əlaqə olmadan proqram 30 gün işləyir (7-ci gündən xəbərdarlıqlar), sonra əlaqə bərpa olunana qədər yeni bekaplar dayanır. Məlumatlar həmişə əlçatandır.</p>
        <h3>Fayl ilə (internetsiz server)</h3>
        <p>«Lisenziya» səhifəsində <b>server kodunu</b> (<code>CFG-XXXX-XXXX-XXXX-XXXX</code>) kopyalayıb bizə göndərin. Biz <code>.lic</code> faylı qaytaracağıq — onu həmin səhifəyə sürükləyin.</p>` },
      { id: 'devices', h: 'Cihazların əlavə edilməsi', html: `
        <p>Cihazlarda Configra üçün konfiqurasiyanı oxuya bilən ayrıca hesab yaradın (məsələn, <code>backup</code>). Bekaplar üçün bu kifayətdir.</p>
        <h3>Əl ilə</h3>
        <p><b>Cihazlar → Əlavə et</b>: IP, istehsalçı, login, şifrə, qoşulma üsulu (SSH və ya Telnet). <b>«Bağlantını yoxla»</b> düyməsi hər şeyin düzgün olduğunu dərhal göstərir.</p>
        <h3>CSV siyahısından</h3>
        <p><b>Cihazlar → CSV idxalı</b>. Birinci sətir başlıqlardır:</p>
        <pre data-block="csv"></pre>
        <p><code>vendor</code> dəyərləri: cisco, huawei, hpe, aruba, juniper, fortinet, paloalto, mikrotik, extreme, dell, tplink və digərləri. <code>backup_policy</code>: daily, weekly və ya manual.</p>
        <h3>Şəbəkə skaneri ilə</h3>
        <p><b>Şəbəkə skaneri</b> alt şəbəkələrdə cihazları tapır və istehsalçını müəyyən edir; tapılanlar bir kliklə əlavə olunur.</p>
        <p>Cihaz şifrələri bazada şifrələnmiş saxlanılır. Əlavə etdikdən sonra Configra cədvəl üzrə (standart olaraq hər gecə) nüsxə çıxarır — onu <b>Tənzimləmələr → Bekap</b> bölməsində dəyişmək olar.</p>` },
      { id: 'syslog', h: 'Dəyişiklik jurnalı (syslog)', html: `
        <p><b>Kimin, nə vaxt və nəyi</b> dəyişdiyini görmək üçün cihazlar syslog-u Configra serverinə göndərməlidir. Aşağıdakı əmrləri hər cihazda icra edin — IP artıq səhifənin yuxarısındakı sahədən götürülüb.</p>
        <p>Vacib: cihaz «Cihazlar» bölməsinə jurnal göndərdiyi eyni IP ilə əlavə olunmalıdır. Əks halda <b>Dəyişiklik jurnalı → Cihazların tənzimlənməsi</b> səhifəsində «Jurnallar inventarda olmayan ünvanlardan gəlir» xəbərdarlığı və belə ünvanların siyahısı görünəcək.</p>
        <div data-block="snippets"></div>
        <h3>Windows brandmaueri</h3>
        <p>Quraşdırma zamanı brandmauer işarəsini götürmüsünüzsə, portları əl ilə açın (administrator kimi əmr sətri):</p>
        <pre data-block="fw"></pre>
        <p>Qəbulu <b>Dəyişiklik jurnalı</b> bölməsindəki <b>«Test hadisəsi göndər»</b> düyməsi ilə yoxlayın: bir neçə saniyəyə jurnalda görünəcək.</p>` },
      { id: 'notify', h: 'Bildirişlər', html: `
        <h3>Telegram</h3>
        <ol>
          <li><a href="https://t.me/BotFather" target="_blank" rel="noopener">@BotFather</a>-a <code>/newbot</code> yazın və <b>bot tokenini</b> alın.</li>
          <li>Botu qrupa əlavə edin (və ya özünüz ona yazın) və <b>Chat ID</b>-ni öyrənin, məsələn <a href="https://t.me/userinfobot" target="_blank" rel="noopener">@userinfobot</a> ilə. Qrupların ID-si mənfi ilə başlayır.</li>
          <li>Hər iki dəyəri <b>Tənzimləmələr → Bildirişlər → Telegram</b> bölməsinə yazın və «Yoxla» basın.</li>
        </ol>
        <p>Bot həmçinin <code>/find 192.168.1.10</code> — IP, MAC və ya ad haradadır (svitç, port, VLAN, Wi-Fi), <code>/report</code> — həftəlik hesabat indi əmrlərinə cavab verir.</p>
        <h3>E-poçt, Slack, Discord, vebhuklar</h3>
        <p>Həmin yerdə, <b>Tənzimləmələr → Bildirişlər</b>: e-poçt üçün SMTP server, port (adətən 587), login, şifrə və alıcı lazımdır.</p>` },
      { id: 'backup', h: 'Proqramın öz nüsxələri və köçürmə', html: `
        <ul>
          <li><b>Baza nüsxəsi</b> hər gün avtomatik çıxarılır: <b>Tənzimləmələr → Sistem</b>. Orada nüsxəni əl ilə çıxarıb yükləmək də olar.</li>
          <li><b>Tənzimləmələrin ixracı</b> (cihazlar, istifadəçilər, bildirişlər, tema) — <b>Tənzimləmələr → Sistem → İxrac</b>; yeni serverdə idxal da oradadır.</li>
          <li><b>Başqa serverə köçürmə:</b> Configra-nı yeni serverə quraşdırın və quraşdırma ustasının «İdxal» addımında köhnə serverin məlumat qovluğunu göstərin — və ya ixrac faylını idxal edin. Açarlı lisenziyanı yenidən aktivləşdirin (köhnə serverdəki yeri xahişinizlə boşaldacağıq).</li>
        </ul>` },
      { id: 'update', h: 'Yeniləmə', html: `
        <p>Yeni versiyanı <a href="../#download">saytdan</a> yükləyin və quraşdırıcını köhnənin üzərindən işə salın. Xidmət özü dayanıb başlayacaq, məlumatlar və lisenziya saxlanılır. Nə dəyişdiyi <a href="https://github.com/ATwoit/configra/releases" target="_blank" rel="noopener">relizlər</a> səhifəsindədir.</p>` },
      { id: 'trouble', h: 'Tez-tez rast gəlinən problemlər', html: `
        <dl class="qa-list">
          <dt>Quraşdırmadan sonra səhifə açılmır</dt>
          <dd><code>services.msc</code>-də <b>Configra</b> xidmətini yoxlayın — «İşləyir» olmalıdır. Port başqa proqram tərəfindən tutulubsa, yenidən quraşdırıb başqa port seçin. Başqa kompüterlərdən giriş üçün brandmauerdə port açıq olmalıdır.</dd>
          <dt>Bekap: «SSH timeout»</dt>
          <dd>Configra serveri cihaza çata bilmir: marşrutu, cihazdakı ACL-i (server IP-sindən SSH icazəlidirmi) və portu yoxlayın.</dd>
          <dt>Bekap: «Authentication failed»</dt>
          <dd>Login və ya şifrə yanlışdır, ya da hesabın konfiqurasiyanı oxumağa icazəsi yoxdur. Cihaz kartında «Bağlantını yoxla» ilə yoxlayın.</dd>
          <dt>Dəyişiklik jurnalı boşdur</dt>
          <dd>Cihazlar syslog göndərmir və ya paketlər çatmır: yuxarıdakı əmrləri, brandmauerdə 514 portunu və Configra-dakı cihaz IP-sinin jurnalların gəldiyi ünvanla üst-üstə düşdüyünü yoxlayın.</dd>
          <dt>Lisenziya aktivləşmir</dt>
          <dd>Serverə lisenziya serverinə çıxan HTTPS lazımdır. İnternet proksi ilədirsə, onu «Lisenziya» səhifəsində göstərin. Qapalı şəbəkə üçün bizdən lisenziya faylı istəyin.</dd>
          <dt>Administrator şifrəsini unutmusunuz</dt>
          <dd>Başqa administrator kimi daxil olub <b>Tənzimləmələr → İstifadəçilər</b> bölməsində şifrəni sıfırlayın. Administrator birdirsə, bizə yazın, kömək edəcəyik.</dd>
        </dl>` },
    ],
  },
}
