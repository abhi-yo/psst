// Columns follow the language selector. Bind only interface nodes, never chat text.
const rows = `Language|Idioma|भाषा|Langue|Idioma|语言|Sprache|言語|اللغة|Bahasa|Язык|ভাষা
Psst — Anonymous chat|Psst — Chat anónimo|Psst — गुमनाम चैट|Psst — Chat anonyme|Psst — Chat anônimo|Psst — 匿名聊天|Psst — Anonymer Chat|Psst — 匿名チャット|Psst — دردشة مجهولة|Psst — Obrolan anonim|Psst — Анонимный чат|Psst — পরিচয়হীন চ্যাট
Psst home|Inicio de Psst|Psst होम|Accueil de Psst|Início do Psst|Psst 首页|Psst-Startseite|Psst ホーム|الصفحة الرئيسية لـ Psst|Beranda Psst|На главную Psst|Psst হোম
Connecting|Conectando|जुड़ रहे हैं|Connexion|Conectando|连接中|Verbinden|接続中|جارٍ الاتصال|Menghubungkan|Подключение|সংযোগ হচ্ছে
Offline|Sin conexión|ऑफ़लाइन|Hors ligne|Offline|离线|Offline|オフライン|غير متصل|Offline|Нет сети|অফলাইন
# online|# en línea|# ऑनलाइन|# en ligne|# online|# 人在线|# online|# 人がオンライン|# متصل الآن|# online|В сети: #|# অনলাইন
Talk to a stranger|Habla con alguien|किसी अजनबी से बात करें|Parlez à un inconnu|Converse com alguém|和陌生人聊聊|Triff jemanden|知らない人と話そう|تحدّث مع شخص غريب|Ngobrol dengan orang baru|Поговорите с незнакомцем|অচেনা কারও সঙ্গে কথা বলুন
One-on-one chat. No names, no history.|Chat privado. Sin nombres ni historial.|निजी चैट। न नाम, न हिस्ट्री।|En tête-à-tête. Sans nom ni historique.|Conversa a dois. Sem nomes nem histórico.|一对一聊天，无需姓名，不留记录。|Zu zweit. Ohne Namen und Verlauf.|二人だけの会話。名前も履歴もなし。|دردشة ثنائية بلا أسماء أو سجل.|Obrolan berdua. Tanpa nama atau riwayat.|Чат один на один. Без имён и истории.|দুজনের চ্যাট। নাম লাগে না, ইতিহাস থাকে না।
Start chatting|Empezar a chatear|चैट शुरू करें|Démarrer le chat|Começar a conversar|开始聊天|Chat starten|チャットを始める|ابدأ الدردشة|Mulai mengobrol|Начать чат|চ্যাট শুরু করুন
Chats disappear when you leave|Los chats desaparecen al salir|बाहर निकलते ही चैट मिट जाती है|Les conversations disparaissent à votre départ|As conversas somem quando você sai|离开后聊天记录会消失|Beim Verlassen verschwindet der Chat|退出するとチャットは消えます|تختفي المحادثة عند المغادرة|Obrolan hilang saat kamu keluar|При выходе переписка исчезнет|বেরিয়ে গেলে চ্যাট মুছে যাবে
Finding a stranger…|Buscando a alguien…|किसी को ढूँढ रहे हैं…|Recherche en cours…|Procurando alguém…|正在寻找聊天对象…|Suche läuft…|相手を探しています…|جارٍ البحث عن شخص…|Mencari teman ngobrol…|Ищем собеседника…|কাউকে খোঁজা হচ্ছে…
You’ll be connected automatically.|Te conectaremos automáticamente.|आप अपने आप जुड़ जाएँगे।|La connexion se fera automatiquement.|A conexão será automática.|找到后会自动连接。|Du wirst automatisch verbunden.|自動的に接続されます。|سيتم توصيلك تلقائيًا.|Kamu akan terhubung otomatis.|Соединение установится автоматически.|আপনি নিজে থেকেই যুক্ত হবেন।
Cancel|Cancelar|रद्द करें|Annuler|Cancelar|取消|Abbrechen|キャンセル|إلغاء|Batal|Отмена|বাতিল
Connecting to the server…|Conectando al servidor…|सर्वर से जुड़ रहे हैं…|Connexion au serveur…|Conectando ao servidor…|正在连接服务器…|Verbinde mit dem Server…|サーバーに接続中…|جارٍ الاتصال بالخادم…|Menghubungkan ke server…|Подключение к серверу…|সার্ভারের সঙ্গে সংযোগ হচ্ছে…
Securing your chat…|Protegiendo tu chat…|चैट सुरक्षित कर रहे हैं…|Sécurisation du chat…|Protegendo sua conversa…|正在加密聊天…|Chat wird verschlüsselt…|チャットを暗号化中…|جارٍ تشفير الدردشة…|Mengamankan obrolan…|Шифруем чат…|চ্যাট সুরক্ষিত করা হচ্ছে…
Stranger disconnected|La otra persona se desconectó|अजनबी चले गए|L’autre personne est partie|A outra pessoa saiu|对方已断开连接|Dein Gegenüber hat den Chat verlassen|相手が退出しました|غادر الطرف الآخر|Lawan bicara keluar|Собеседник вышел|অন্যজন চলে গেছেন
Stranger disconnected. New chat started.|La otra persona se fue. Nuevo chat iniciado.|अजनबी चले गए। नई चैट शुरू हो गई।|L’autre personne est partie. Nouveau chat ouvert.|A outra pessoa saiu. Nova conversa iniciada.|对方已离开，已开始新聊天。|Dein Gegenüber ist gegangen. Neuer Chat gestartet.|相手が退出し、新しいチャットが始まりました。|غادر الطرف الآخر. بدأت دردشة جديدة.|Lawan bicara keluar. Obrolan baru dimulai.|Собеседник вышел. Начат новый чат.|অন্যজন চলে গেছেন। নতুন চ্যাট শুরু হয়েছে।
Connection lost. Reconnecting…|Conexión perdida. Reconectando…|कनेक्शन टूट गया। फिर से जुड़ रहे हैं…|Connexion perdue. Reconnexion…|Conexão perdida. Reconectando…|连接中断，正在重连…|Verbindung verloren. Neuer Versuch…|接続が切れました。再接続中…|انقطع الاتصال. جارٍ إعادة الاتصال…|Koneksi terputus. Menghubungkan ulang…|Связь потеряна. Подключаемся снова…|সংযোগ বিচ্ছিন্ন। আবার চেষ্টা হচ্ছে…
Secure connection failed. Chat closed.|Falló la conexión segura. Chat cerrado.|सुरक्षित कनेक्शन नहीं बना। चैट बंद हो गई।|Échec de la connexion sécurisée. Chat fermé.|Falha na conexão segura. Conversa encerrada.|安全连接失败，聊天已关闭。|Sichere Verbindung fehlgeschlagen. Chat beendet.|安全に接続できなかったため、チャットを終了しました。|تعذّر الاتصال الآمن. أُغلقت الدردشة.|Koneksi aman gagal. Obrolan ditutup.|Защищённое соединение не удалось. Чат закрыт.|নিরাপদ সংযোগ হয়নি। চ্যাট বন্ধ হয়েছে।
Open Psst over HTTPS to chat securely.|Abre Psst con HTTPS para chatear de forma segura.|सुरक्षित चैट के लिए HTTPS पर Psst खोलें।|Ouvrez Psst en HTTPS pour discuter en sécurité.|Abra o Psst via HTTPS para conversar com segurança.|请通过 HTTPS 打开 Psst 以安全聊天。|Öffne Psst über HTTPS für einen sicheren Chat.|安全に話すには HTTPS で Psst を開いてください。|افتح Psst عبر HTTPS للدردشة بأمان.|Buka Psst melalui HTTPS untuk mengobrol dengan aman.|Для безопасного общения откройте Psst по HTTPS.|নিরাপদ চ্যাটের জন্য HTTPS দিয়ে Psst খুলুন।
Slow down a little|Ve un poco más despacio|थोड़ा रुकें|Ralentissez un peu|Vá um pouco mais devagar|请稍慢一点|Etwas langsamer bitte|少し間を空けてください|تمهّل قليلًا|Pelan-pelan dulu|Чуть помедленнее|একটু ধীরে
Send a chat message before sharing again.|Envía un mensaje antes de volver a compartir.|दोबारा शेयर करने से पहले एक मैसेज भेजें।|Envoyez un message avant de partager à nouveau.|Envie uma mensagem antes de compartilhar de novo.|再次分享前请先发一条消息。|Sende vor dem nächsten Teilen eine Nachricht.|もう一度共有する前にメッセージを送ってください。|أرسل رسالة قبل المشاركة مجددًا.|Kirim pesan sebelum berbagi lagi.|Отправьте сообщение, прежде чем снова делиться.|আবার শেয়ার করার আগে একটি বার্তা পাঠান।
Stranger|Desconocido|अजनबी|Inconnu|Desconhecido|陌生人|Gegenüber|相手|شخص غريب|Teman chat|Собеседник|অপরিচিত
You|Tú|आप|Vous|Você|你|Du|あなた|أنت|Kamu|Вы|আপনি
Next|Siguiente|अगला|Suivant|Próximo|下一位|Weiter|次へ|التالي|Lanjut|Далее|পরবর্তী
Stranger is typing…|Escribiendo…|अजनबी लिख रहे हैं…|L’autre personne écrit…|Digitando…|对方正在输入…|Dein Gegenüber schreibt…|相手が入力中…|الطرف الآخر يكتب…|Sedang mengetik…|Собеседник печатает…|অন্যজন লিখছেন…
React to message|Reaccionar al mensaje|मैसेज पर प्रतिक्रिया दें|Réagir au message|Reagir à mensagem|回应消息|Auf Nachricht reagieren|メッセージにリアクション|تفاعل مع الرسالة|Beri reaksi|Отреагировать на сообщение|বার্তায় প্রতিক্রিয়া দিন
Activities and attachments|Actividades y archivos|गतिविधियाँ और फ़ाइलें|Activités et pièces jointes|Atividades e anexos|活动和附件|Aktivitäten und Anhänge|アクティビティと添付ファイル|الأنشطة والمرفقات|Aktivitas dan lampiran|Занятия и вложения|কার্যক্রম ও সংযুক্তি
Message|Mensaje|मैसेज|Message|Mensagem|消息|Nachricht|メッセージ|رسالة|Pesan|Сообщение|বার্তা
Type a message…|Escribe un mensaje…|मैसेज लिखें…|Écrivez un message…|Digite uma mensagem…|输入消息…|Nachricht schreiben…|メッセージを入力…|اكتب رسالة…|Tulis pesan…|Введите сообщение…|বার্তা লিখুন…
Send|Enviar|भेजें|Envoyer|Enviar|发送|Senden|送信|إرسال|Kirim|Отправить|পাঠান
End|Terminar|समाप्त करें|Terminer|Encerrar|结束|Beenden|終了|إنهاء|Akhiri|Завершить|শেষ
Encrypted chat details|Detalles del chat cifrado|एन्क्रिप्टेड चैट की जानकारी|Détails du chat chiffré|Detalhes da conversa criptografada|加密聊天详情|Details zur Verschlüsselung|暗号化チャットの詳細|تفاصيل الدردشة المشفّرة|Detail obrolan terenkripsi|Сведения о шифровании чата|এনক্রিপ্ট করা চ্যাটের তথ্য
Secret Mission|Misión secreta|गुप्त मिशन|Mission secrète|Missão secreta|秘密任务|Geheimauftrag|秘密のミッション|مهمة سرية|Misi rahasia|Тайная миссия|গোপন মিশন
Dismiss Secret Mission|Ocultar misión secreta|गुप्त मिशन छिपाएँ|Masquer la mission secrète|Ocultar missão secreta|隐藏秘密任务|Geheimauftrag ausblenden|秘密のミッションを閉じる|إخفاء المهمة السرية|Sembunyikan misi rahasia|Скрыть тайную миссию|গোপন মিশন লুকান
Get Stranger to say a secret word in two minutes. They’ll only find out if you win.|Haz que la otra persona diga una palabra secreta en dos minutos. Solo lo sabrá si ganas.|दो मिनट में अजनबी से एक गुप्त शब्द बुलवाएँ। उन्हें तभी पता चलेगा जब आप जीतेंगे।|Faites dire un mot secret à l’autre personne en deux minutes. Elle ne le saura que si vous gagnez.|Faça a outra pessoa dizer uma palavra secreta em dois minutos. Ela só saberá se você ganhar.|让对方在两分钟内说出暗号。只有你赢了，对方才会知道。|Bring dein Gegenüber in zwei Minuten dazu, ein geheimes Wort zu sagen. Erst wenn du gewinnst, erfährt es davon.|2分以内に相手に秘密の言葉を言わせよう。あなたが勝つまで相手には秘密です。|اجعل الطرف الآخر يقول كلمة سرية خلال دقيقتين. لن يعرف بالمهمة إلا إذا فزت.|Pancing lawan bicara agar menyebut kata rahasia dalam dua menit. Dia hanya akan tahu jika kamu menang.|Добейтесь, чтобы за две минуты собеседник сказал секретное слово. Он узнает об этом только при вашей победе.|দুই মিনিটের মধ্যে অন্যজনকে দিয়ে গোপন শব্দটি বলান। আপনি জিতলেই শুধু তিনি জানতে পারবেন।
Start mission|Iniciar misión|मिशन शुरू करें|Lancer la mission|Iniciar missão|开始任务|Auftrag starten|ミッション開始|ابدأ المهمة|Mulai misi|Начать миссию|মিশন শুরু করুন
Only you|Solo tú|सिर्फ़ आप|Vous seul|Só você|仅你可见|Nur du|自分だけ|لك فقط|Hanya kamu|Только вы|শুধু আপনি
You won Secret Mission!|¡Ganaste la misión secreta!|आप गुप्त मिशन जीत गए!|Vous avez réussi la mission secrète !|Você venceu a missão secreta!|你赢得了秘密任务！|Geheimauftrag geschafft!|ミッション成功！|فزت بالمهمة السرية!|Kamu menang misi rahasia!|Вы выиграли тайную миссию!|আপনি গোপন মিশন জিতেছেন!
Stranger won Secret Mission!|¡La otra persona ganó la misión secreta!|अजनबी गुप्त मिशन जीत गए!|L’autre personne a réussi la mission secrète !|A outra pessoa venceu a missão secreta!|对方赢得了秘密任务！|Dein Gegenüber hat gewonnen!|相手がミッションに成功しました！|فاز الطرف الآخر بالمهمة السرية!|Lawan bicara menang misi rahasia!|Собеседник выиграл тайную миссию!|অন্যজন গোপন মিশন জিতেছেন!
You got Stranger to say|Lograste que dijera|आपने अजनबी से कहलवाया|Vous lui avez fait dire|Você fez a outra pessoa dizer|你让对方说出了|Dank dir fiel das Wort|相手に言わせた言葉|جعلت الطرف الآخر يقول|Kamu berhasil memancingnya mengatakan|Благодаря вам собеседник написал|আপনি অন্যজনকে দিয়ে বলিয়েছেন
Their goal was to get you to say|Su objetivo era que dijeras|उनका लक्ष्य था आपसे कहलवाना|Son but était de vous faire dire|O objetivo era fazer você dizer|对方的目标是让你说出|Du solltest Folgendes sagen|相手があなたに言わせたかった言葉|كان هدفه أن تقول|Targetnya membuatmu mengatakan|Цель собеседника — добиться от вас слов|তাঁর লক্ষ্য ছিল আপনাকে দিয়ে বলানো
Get Stranger to say|Haz que diga|अजनबी से कहलवाएँ|Faites-lui dire|Faça a outra pessoa dizer|让对方说出|Lass dein Gegenüber dies sagen|相手に言わせたい言葉|اجعل الطرف الآخر يقول|Pancing dia agar mengatakan|Сделайте так, чтобы собеседник написал|অন্যজনকে দিয়ে বলান
Time’s up|Se acabó el tiempo|समय पूरा हुआ|Temps écoulé|Tempo esgotado|时间到|Zeit abgelaufen|時間切れ|انتهى الوقت|Waktu habis|Время вышло|সময় শেষ
Your mission stayed secret.|Tu misión sigue en secreto.|आपका मिशन गुप्त रहा।|Votre mission est restée secrète.|Sua missão ficou em segredo.|你的任务仍是秘密。|Dein Auftrag blieb geheim.|ミッションは秘密のままです。|بقيت مهمتك سرية.|Misimu tetap rahasia.|Ваша миссия осталась в тайне.|আপনার মিশন গোপনই রইল।
Dismiss|Cerrar|बंद करें|Fermer|Fechar|关闭|Schließen|閉じる|إغلاق|Tutup|Закрыть|বন্ধ করুন
Try again|Reintentar|फिर कोशिश करें|Réessayer|Tentar de novo|重试|Erneut versuchen|再挑戦|حاول مجددًا|Coba lagi|Ещё раз|আবার চেষ্টা করুন
Reveal country|Revelar país|देश बताएँ|Révéler le pays|Revelar país|互相公开国家|Land teilen|国を教え合う|مشاركة البلد|Bagikan negara|Показать страну|দেশ জানান
Waiting for Stranger to agree…|Esperando su aprobación…|अजनबी की सहमति का इंतज़ार है…|En attente de son accord…|Aguardando confirmação…|等待对方同意…|Warten auf Zustimmung…|相手の同意を待っています…|بانتظار موافقة الطرف الآخر…|Menunggu persetujuan…|Ждём согласия собеседника…|অন্যজনের সম্মতির অপেক্ষায়…
Stranger wants to exchange countries.|La otra persona quiere intercambiar países.|अजनबी एक-दूसरे का देश जानना चाहते हैं।|L’autre personne propose de révéler vos pays respectifs.|A outra pessoa quer que vocês revelem seus países.|对方想互相公开所在国家。|Dein Gegenüber möchte eure Länder austauschen.|相手が国を教え合いたいそうです。|يريد الطرف الآخر أن يعرف كل منكما بلد الآخر.|Lawan bicara ingin saling berbagi negara.|Собеседник предлагает показать друг другу свои страны.|অন্যজন একে অপরের দেশ জানতে চান।
Both countries are estimated from IP addresses and shared only if you both agree.|Los países se estiman por IP y solo se muestran si ambos aceptan.|आईपी से देश का अनुमान लगता है। दोनों की सहमति पर ही देश दिखेंगे।|Les pays sont estimés à partir des adresses IP et révélés uniquement avec votre accord mutuel.|Os países são estimados pelo IP e só aparecem se ambos concordarem.|根据 IP 地址推测所在国家，仅在双方同意后显示。|Beide Länder werden per IP geschätzt und nur angezeigt, wenn ihr beide zustimmt.|IP アドレスから国を推定し、双方が同意した場合のみ表示します。|نقدّر البلدين من عنوانَي IP ولا نعرضهما إلا بموافقتكما معًا.|Negara diperkirakan dari alamat IP dan hanya ditampilkan jika kalian berdua setuju.|Страны определяются приблизительно по IP и отображаются только с обоюдного согласия.|আইপি ঠিকানা থেকে দেশ অনুমান করা হয়। দুজন রাজি হলেই তা দেখানো হবে।
Accept|Aceptar|स्वीकार करें|Accepter|Aceitar|同意|Annehmen|同意する|موافقة|Terima|Принять|সম্মত
Decline|Rechazar|मना करें|Refuser|Recusar|拒绝|Ablehnen|断る|رفض|Tolak|Отклонить|না
A country couldn’t be detected. Neither was shared.|No se pudo detectar un país. No se reveló ninguno.|एक देश का पता नहीं चला। कोई भी देश साझा नहीं हुआ।|Un pays est indétectable. Aucun n’a été révélé.|Não foi possível detectar um país. Nenhum foi revelado.|无法识别一方的国家，双方均未公开。|Ein Land war nicht erkennbar. Keines wurde geteilt.|国を特定できなかったため、どちらの国も共有されませんでした。|تعذّر تحديد أحد البلدين، فلم نعرض أيًا منهما.|Satu negara tidak terdeteksi. Keduanya tidak dibagikan.|Одну из стран определить не удалось. Обе скрыты.|একটি দেশ শনাক্ত করা যায়নি। কোনো দেশই দেখানো হয়নি।
Country request canceled|Solicitud cancelada|देश बताने का अनुरोध रद्द हुआ|Demande annulée|Pedido cancelado|已取消请求|Anfrage zurückgezogen|国の共有リクエストが取り消されました|أُلغي طلب مشاركة البلد|Permintaan dibatalkan|Запрос отменён|দেশ জানানোর অনুরোধ বাতিল হয়েছে
Stranger declined the exchange|La otra persona rechazó la solicitud|अजनबी ने मना कर दिया|L’autre personne a refusé|A outra pessoa recusou|对方拒绝了请求|Dein Gegenüber hat abgelehnt|相手が共有を断りました|رفض الطرف الآخر المشاركة|Lawan bicara menolak permintaan|Собеседник отказался|অন্যজন রাজি হননি
Photo|Foto|फ़ोटो|Photo|Foto|照片|Foto|写真|صورة|Foto|Фото|ছবি
Shared photo|Foto compartida|साझा की गई फ़ोटो|Photo partagée|Foto compartilhada|分享的照片|Geteiltes Foto|共有された写真|صورة مشتركة|Foto yang dibagikan|Отправленное фото|শেয়ার করা ছবি
View photo|Ver foto|फ़ोटो देखें|Voir la photo|Ver foto|查看照片|Foto ansehen|写真を見る|عرض الصورة|Lihat foto|Посмотреть фото|ছবি দেখুন
File too large or empty|Archivo demasiado grande o vacío|फ़ाइल बहुत बड़ी है या खाली है|Fichier trop volumineux ou vide|Arquivo muito grande ou vazio|文件过大或为空|Datei zu groß oder leer|ファイルが大きすぎるか空です|الملف كبير جدًا أو فارغ|File terlalu besar atau kosong|Файл слишком большой или пустой|ফাইলটি খুব বড় অথবা খালি
Could not open that photo|No se pudo abrir la foto|फ़ोटो नहीं खुली|Impossible d’ouvrir la photo|Não foi possível abrir a foto|无法打开照片|Foto konnte nicht geöffnet werden|写真を開けませんでした|تعذّر فتح الصورة|Foto tidak bisa dibuka|Не удалось открыть фото|ছবি খোলা যায়নি
Chess|Ajedrez|शतरंज|Échecs|Xadrez|国际象棋|Schach|チェス|شطرنج|Catur|Шахматы|দাবা
White|Blancas|सफ़ेद|Blancs|Brancas|白方|Weiß|白|الأبيض|Putih|Белые|সাদা
Black|Negras|काले|Noirs|Pretas|黑方|Schwarz|黒|الأسود|Hitam|Чёрные|কালো
Checkmate|Jaque mate|शह और मात|Échec et mat|Xeque-mate|将死|Schachmatt|チェックメイト|كش مات|Skakmat|Мат|কিস্তিমাত
Tie|Tablas|बराबरी|Partie nulle|Empate|和棋|Remis|引き分け|تعادل|Remis|Ничья|ড্র
Your move|Tu turno|आपकी चाल|À vous|Sua vez|轮到你|Dein Zug|あなたの手番|دورك|Giliranmu|Ваш ход|আপনার চাল
Waiting for move|Esperando jugada|चाल का इंतज़ार|En attente|Aguardando jogada|等待对方走棋|Warte auf Zug|相手の手番|بانتظار النقلة|Menunggu langkah|Ход соперника|চালের অপেক্ষায়
Draw|Dibujar|चित्र बनाएँ|Dessiner|Desenhar|画画|Zeichnen|お絵描き|رسم|Menggambar|Рисовать|আঁকুন
Shared sketch|Dibujo compartido|साझा चित्र|Dessin partagé|Desenho compartilhado|一起画画|Gemeinsam zeichnen|一緒にお絵描き|رسم مشترك|Menggambar bersama|Совместный рисунок|একসঙ্গে আঁকা
Clear|Borrar|मिटाएँ|Effacer|Limpar|清空|Löschen|消去|مسح|Hapus|Очистить|মুছুন
Watch or listen|Ver o escuchar|देखें या सुनें|Regarder ou écouter|Assistir ou ouvir|一起看或听|Ansehen oder anhören|一緒に見る・聴く|شاهد أو استمع|Tonton atau dengarkan|Смотреть или слушать|দেখুন বা শুনুন
Direct HTTPS audio or video URL|URL HTTPS directa de audio o video|ऑडियो या वीडियो का सीधा HTTPS लिंक|Lien HTTPS direct audio ou vidéo|Link HTTPS direto de áudio ou vídeo|音视频 HTTPS 直链|Direkter HTTPS-Link zu Audio oder Video|音声・動画の直接 HTTPS リンク|رابط HTTPS مباشر لصوت أو فيديو|URL HTTPS langsung audio atau video|Прямая HTTPS-ссылка на аудио или видео|অডিও বা ভিডিওর সরাসরি HTTPS লিঙ্ক
Share|Compartir|साझा करें|Partager|Compartilhar|分享|Teilen|共有|مشاركة|Bagikan|Поделиться|শেয়ার করুন
Enter a direct HTTPS link|Introduce un enlace HTTPS directo|सीधा HTTPS लिंक डालें|Entrez un lien HTTPS direct|Insira um link HTTPS direto|请输入 HTTPS 直链|Direkten HTTPS-Link eingeben|直接 HTTPS リンクを入力してください|أدخل رابط HTTPS مباشرًا|Masukkan tautan HTTPS langsung|Введите прямую HTTPS-ссылку|সরাসরি HTTPS লিঙ্ক দিন
Press Play to join playback|Pulsa Reproducir para unirte|साथ सुनने या देखने के लिए चलाएँ दबाएँ|Appuyez sur Lecture pour rejoindre|Toque em Reproduzir para participar|点击播放即可加入|Drücke auf Wiedergabe, um mitzumachen|再生を押して参加してください|اضغط على تشغيل للانضمام|Tekan Putar untuk bergabung|Нажмите «Пуск», чтобы присоединиться|যোগ দিতে চালান চাপুন
Listening together|Escuchando juntos|साथ सुन रहे हैं|Écoute à deux|Ouvindo juntos|一起听|Gemeinsam hören|一緒に視聴中|نستمع معًا|Mendengarkan bersama|Слушаем вместе|একসঙ্গে শুনছেন
Cannot play this link|No se puede reproducir este enlace|यह लिंक नहीं चल सकता|Lecture du lien impossible|Não foi possível reproduzir o link|无法播放此链接|Link kann nicht abgespielt werden|このリンクは再生できません|تعذّر تشغيل الرابط|Tautan tidak dapat diputar|Не удаётся воспроизвести|এই লিঙ্ক চালানো যাচ্ছে না
Play|Reproducir|चलाएँ|Lecture|Reproduzir|播放|Wiedergabe|再生|تشغيل|Putar|Пуск|চালান
Pause|Pausar|रोकें|Pause|Pausar|暂停|Pause|一時停止|إيقاف مؤقت|Jeda|Пауза|থামান
Seek|Buscar posición|प्लेबैक स्थिति|Position de lecture|Posição de reprodução|播放进度|Wiedergabeposition|再生位置|موضع التشغيل|Posisi pemutaran|Позиция воспроизведения|প্লেব্যাকের অবস্থান
Only load trusted media. Your IP will be visible to #.|Carga solo contenido de confianza. # verá tu IP.|सिर्फ़ भरोसेमंद मीडिया खोलें। # को आपका आईपी दिखेगा।|Ne chargez que du contenu fiable. # verra votre IP.|Carregue apenas mídia confiável. # verá seu IP.|请仅加载可信媒体。# 将看到你的 IP 地址。|Lade nur vertrauenswürdige Medien. # sieht deine IP-Adresse.|信頼できるメディアのみ読み込んでください。# にあなたの IP アドレスが伝わります。|حمّل وسائط موثوقة فقط. سيظهر عنوان IP الخاص بك للموقع #.|Muat hanya media tepercaya. # dapat melihat alamat IP kamu.|Загружайте медиа только из проверенных источников. Сайт # увидит ваш IP-адрес.|শুধু বিশ্বস্ত মিডিয়া খুলুন। # আপনার আইপি ঠিকানা দেখতে পাবে।
Load media|Cargar contenido|मीडिया खोलें|Charger le média|Carregar mídia|加载媒体|Medien laden|読み込む|تحميل الوسائط|Muat media|Загрузить|মিডিয়া খুলুন
End the current activity first|Termina primero la actividad actual|पहले मौजूदा गतिविधि समाप्त करें|Terminez d’abord l’activité en cours|Encerre a atividade atual primeiro|请先结束当前活动|Beende zuerst die aktuelle Aktivität|先に現在のアクティビティを終了してください|أنهِ النشاط الحالي أولًا|Akhiri aktivitas saat ini dulu|Сначала завершите текущее занятие|আগে বর্তমান কাজ শেষ করুন
How it works|Cómo funciona|यह कैसे काम करता है|Mode d’emploi|Como funciona|使用说明|So geht’s|使い方|طريقة الاستخدام|Cara kerja|Как это работает|যেভাবে কাজ করে
Messages and attachments are encrypted between browsers. For extra assurance, compare this room code with your partner over a separate trusted channel.|Los mensajes y archivos se cifran entre navegadores. Para mayor seguridad, compara este código de sala con la otra persona por otro medio de confianza.|मैसेज और फ़ाइलें ब्राउज़रों के बीच एन्क्रिप्ट होते हैं। अतिरिक्त सुरक्षा के लिए किसी दूसरे भरोसेमंद माध्यम से सामने वाले के साथ इस कमरे का कोड मिलाएँ।|Les messages et pièces jointes sont chiffrés entre navigateurs. Pour plus de sécurité, comparez ce code avec l’autre personne via un autre canal de confiance.|Mensagens e anexos são criptografados entre navegadores. Para maior segurança, compare este código da sala com a outra pessoa por outro canal confiável.|消息和附件在浏览器之间加密传输。为提高安全性，请通过其他可信渠道与对方核对此房间代码。|Nachrichten und Anhänge werden zwischen den Browsern verschlüsselt. Vergleicht diesen Raumcode zur Sicherheit über einen anderen vertrauenswürdigen Kanal.|メッセージと添付ファイルはブラウザ間で暗号化されます。より確実に確認するには、別の信頼できる手段で相手とこのルームコードを照合してください。|تُشفّر الرسائل والمرفقات بين المتصفحين. لمزيد من الاطمئنان، قارنا رمز الغرفة عبر وسيلة أخرى موثوقة.|Pesan dan lampiran dienkripsi antarperamban. Agar lebih yakin, cocokkan kode ruang ini dengan lawan bicara lewat saluran tepercaya lain.|Сообщения и вложения шифруются между браузерами. Для дополнительной проверки сверьте этот код комнаты с собеседником по другому доверенному каналу.|বার্তা ও সংযুক্তি দুই ব্রাউজারের মধ্যে এনক্রিপ্ট করা হয়। বাড়তি নিশ্চয়তার জন্য অন্য কোনো বিশ্বস্ত মাধ্যমে দুজনে এই ঘরের কোড মিলিয়ে নিন।
Each of you can start a private two-minute mission. Get Stranger to type your word or phrase. The first win ends both missions for this chat and reveals only the winning goal. Timeouts stay private.|Cada persona puede iniciar una misión secreta de dos minutos. Haz que la otra escriba tu palabra o frase. La primera victoria termina ambas misiones en este chat y solo revela el objetivo ganador. Nadie sabrá si se te acaba el tiempo.|दोनों अपना दो मिनट का गुप्त मिशन शुरू कर सकते हैं। अजनबी से अपना शब्द या वाक्यांश लिखवाएँ। किसी एक के जीतते ही इस चैट के दोनों मिशन खत्म होंगे। सिर्फ़ विजेता का लक्ष्य दिखेगा। समय खत्म होने पर सामने वाले को पता नहीं चलेगा।|Chacun peut lancer une mission secrète de deux minutes. Faites écrire votre mot ou expression à l’autre personne. La première victoire clôt les deux missions pour ce chat et seul le but atteint est révélé. Les délais dépassés restent privés.|Cada pessoa pode iniciar uma missão secreta de dois minutos. Faça a outra digitar sua palavra ou frase. A primeira vitória encerra as duas missões nesta conversa e revela apenas o objetivo vencedor. Se o tempo acabar, só você saberá.|双方都可以单独开启两分钟的秘密任务，让对方打出指定的词或短语。一方获胜后，本次聊天中的两个任务都会结束，只公布胜方的目标。超时不会通知对方。|Ihr könnt jeweils einen geheimen Auftrag für zwei Minuten starten. Bring dein Gegenüber dazu, dein Wort oder deinen Satz zu tippen. Der erste Sieg beendet beide Aufträge für diesen Chat. Nur das erreichte Ziel wird gezeigt. Zeitabläufe bleiben geheim.|それぞれが2分間の秘密のミッションを始められます。相手に指定の言葉を入力させましょう。どちらかが成功すると、このチャットの両方のミッションが終了し、勝者のお題だけが公開されます。時間切れは相手に伝わりません。|يمكن لكل منكما بدء مهمة سرية لدقيقتين. اجعل الطرف الآخر يكتب كلمتك أو عبارتك. ينهي أول فوز المهمتين في هذه الدردشة ويكشف هدف الفائز فقط. إذا انتهى الوقت فلن يعرف الطرف الآخر.|Kalian masing-masing bisa memulai misi rahasia dua menit. Pancing lawan bicara untuk mengetik kata atau frasamu. Kemenangan pertama mengakhiri kedua misi dalam obrolan ini. Hanya target pemenang yang terungkap. Kehabisan waktu tetap rahasia.|Каждый может начать свою тайную миссию на две минуты. Добейтесь, чтобы собеседник написал ваше слово или фразу. Первая победа завершает обе миссии в этом чате. Раскрывается только цель победителя. Об истечении времени узнаете только вы.|দুজনই আলাদা দুই মিনিটের গোপন মিশন শুরু করতে পারেন। অন্যজনকে দিয়ে আপনার শব্দ বা বাক্যাংশটি লেখান। একজন জিতলেই এই চ্যাটে দুজনের মিশন শেষ হবে। শুধু বিজয়ীর লক্ষ্য প্রকাশ করা হবে। সময় শেষ হলে অন্যজন জানবেন না।
Start chatting to meet one random person. Press Next or Esc to switch. Tap Psst to leave.|Empieza a chatear con alguien al azar. Pulsa Siguiente o Esc para cambiar. Toca Psst para salir.|चैट शुरू करने पर आप किसी अजनबी से जुड़ेंगे। बदलने के लिए अगला या Esc दबाएँ। बाहर जाने के लिए Psst दबाएँ।|Démarrez le chat pour rencontrer une personne au hasard. Appuyez sur Suivant ou Échap pour changer et sur Psst pour quitter.|Comece a conversar com alguém aleatório. Use Próximo ou Esc para trocar. Toque em Psst para sair.|开始聊天会随机匹配一人。按“下一位”或 Esc 换人，点 Psst 离开。|Starte einen Chat mit einer zufällig ausgewählten Person. Mit Weiter oder Esc wechselst du. Tippe zum Verlassen auf Psst.|チャットを始めるとランダムに相手が選ばれます。「次へ」か Esc で相手を変更し、Psst で退出します。|ابدأ الدردشة مع شخص عشوائي. اضغط على التالي أو Esc للتبديل، وعلى Psst للمغادرة.|Mulai obrolan dengan satu orang secara acak. Tekan Lanjut atau Esc untuk berganti orang. Ketuk Psst untuk keluar.|Начните чат со случайным собеседником. Нажмите «Далее» или Esc для смены собеседника. Для выхода нажмите Psst.|চ্যাট শুরু করলে এলোপাতাড়িভাবে একজনকে বেছে নেওয়া হবে। বদলাতে পরবর্তী বা Esc চাপুন। বেরোতে Psst চাপুন।
Use + to share a photo, play chess, draw or watch together.|Usa + para enviar fotos, jugar al ajedrez, dibujar o ver algo juntos.|फ़ोटो भेजने, शतरंज खेलने, चित्र बनाने या साथ देखने के लिए + दबाएँ।|Utilisez + pour partager une photo, jouer aux échecs, dessiner ou regarder une vidéo ensemble.|Use + para enviar fotos, jogar xadrez, desenhar ou assistir a algo juntos.|点 + 分享照片、下棋、画画或一起看视频。|Mit + könnt ihr Fotos teilen, Schach spielen, zeichnen oder gemeinsam Videos ansehen.|＋から写真の送信、チェス、お絵描き、一緒に動画を見ることができます。|استخدم + لمشاركة صورة أو للعب الشطرنج أو الرسم أو المشاهدة معًا.|Gunakan + untuk berbagi foto, bermain catur, menggambar, atau menonton bersama.|Нажмите +, чтобы отправить фото, сыграть в шахматы, порисовать или посмотреть видео вместе.|ছবি পাঠাতে, দাবা খেলতে, আঁকতে বা একসঙ্গে ভিডিও দেখতে + চাপুন।
We don’t save chats. The other person can still record or screenshot what you share. Keep personal details private.|No guardamos chats. La otra persona puede grabar o hacer capturas. No compartas datos personales.|हम चैट सेव नहीं करते। सामने वाला रिकॉर्डिंग या स्क्रीनशॉट ले सकता है। निजी जानकारी साझा न करें।|Nous ne conservons pas les chats. L’autre personne peut enregistrer ou capturer l’écran. Gardez vos données personnelles privées.|Não salvamos conversas. A outra pessoa pode gravar ou tirar capturas de tela. Proteja seus dados pessoais.|我们不保存聊天记录。对方仍可录制或截图，请勿透露个人信息。|Wir speichern keine Chats. Dein Gegenüber kann Aufnahmen oder Screenshots machen. Behalte persönliche Daten für dich.|チャットは保存されません。ただし、相手は録画やスクリーンショットを撮ることができます。個人情報は伝えないでください。|لا نحفظ المحادثات. يمكن للطرف الآخر تسجيل ما تشاركه أو التقاط صور للشاشة. احتفظ بمعلوماتك الشخصية لنفسك.|Kami tidak menyimpan obrolan. Lawan bicara bisa merekam atau mengambil tangkapan layar. Jaga kerahasiaan data pribadi.|Мы не сохраняем чаты. Собеседник может вести запись или делать снимки экрана. Не сообщайте личные данные.|আমরা চ্যাট সংরক্ষণ করি না। অন্যজন রেকর্ড বা স্ক্রিনশট নিতে পারেন। ব্যক্তিগত তথ্য গোপন রাখুন।
Reveal country uses an IP-based estimate. VPNs can change the result.|El país se estima por IP. Una VPN puede cambiar el resultado.|आईपी से देश का अनुमान लगाया जाता है। वीपीएन से नतीजा बदल सकता है।|Le pays est estimé via l’adresse IP. Un VPN peut modifier le résultat.|O país é estimado pelo IP. Uma VPN pode alterar o resultado.|所在国家根据 IP 地址推测，使用 VPN 可能影响结果。|Das Land wird anhand der IP geschätzt. VPNs können das Ergebnis ändern.|国は IP アドレスから推定されます。VPN により結果が変わる場合があります。|نقدّر البلد باستخدام عنوان IP. قد يؤثر استخدام VPN في النتيجة.|Negara diperkirakan dari alamat IP. VPN dapat mengubah hasilnya.|Страна определяется приблизительно по IP. VPN может повлиять на результат.|আইপি থেকে দেশ অনুমান করা হয়। ভিপিএন ব্যবহারে ফল বদলাতে পারে।
IP Geolocation by DB-IP|Geolocalización IP de DB-IP|आईपी स्थान सेवा DB-IP द्वारा|Géolocalisation IP par DB-IP|Geolocalização por IP via DB-IP|IP 定位由 DB-IP 提供|IP-Ortung von DB-IP|IP 位置情報提供 DB-IP|تحديد الموقع عبر IP من DB-IP|Geolokasi IP oleh DB-IP|Геолокация по IP от DB-IP|আইপি অবস্থান পরিষেবায় DB-IP
Country estimates are supplied by Cloudflare.|Cloudflare estima el país.|देश का अनुमान Cloudflare देता है।|Pays estimé par Cloudflare.|País estimado pela Cloudflare.|国家信息由 Cloudflare 提供。|Landesschätzung von Cloudflare.|国の推定情報は Cloudflare が提供しています。|توفّر Cloudflare تقديرات البلدان.|Perkiraan negara disediakan oleh Cloudflare.|Страну определяет Cloudflare.|দেশের অনুমান দেয় Cloudflare।
Photos stay hidden until you tap. If you’re under 18, don’t open photos from strangers.|Las fotos permanecen ocultas hasta que las tocas. Si eres menor de 18 años, no abras fotos de desconocidos.|टैप करने तक फ़ोटो छिपी रहती हैं। अगर आपकी उम्र 18 से कम है, तो अजनबियों की फ़ोटो न खोलें।|Les photos restent masquées jusqu’à ce que vous les touchiez. Si vous avez moins de 18 ans, n’ouvrez pas les photos d’inconnus.|As fotos ficam ocultas até você tocar nelas. Se você tem menos de 18 anos, não abra fotos de desconhecidos.|照片在你点按之前会保持隐藏。如果你未满 18 岁，请不要打开陌生人发来的照片。|Fotos bleiben verborgen, bis du darauf tippst. Wenn du unter 18 bist, öffne keine Fotos von Fremden.|写真はタップするまで表示されません。18歳未満の方は、知らない人からの写真を開かないでください。|تبقى الصور مخفية حتى تضغط عليها. إذا كان عمرك أقل من 18 عامًا، فلا تفتح صورًا من الغرباء.|Foto tetap tersembunyi sampai kamu mengetuknya. Jika usiamu di bawah 18 tahun, jangan buka foto dari orang asing.|Фото скрыты, пока вы не нажмёте. Если вам нет 18 лет, не открывайте фото от незнакомцев.|ট্যাপ না করা পর্যন্ত ছবি লুকানো থাকে। আপনার বয়স ১৮-র কম হলে অপরিচিতদের পাঠানো ছবি খুলবেন না।
Third-party notices|Avisos de terceros|तृतीय-पक्ष सूचनाएँ|Mentions de tiers|Avisos de terceiros|第三方声明|Hinweise zu Drittanbietern|第三者に関する表示|إشعارات الجهات الخارجية|Pemberitahuan pihak ketiga|Уведомления третьих сторон|তৃতীয় পক্ষের বিজ্ঞপ্তি
Got it|Entendido|समझ गया|Compris|Entendi|知道了|Verstanden|わかりました|فهمت|Mengerti|Понятно|বুঝেছি`
  .split('\n')
  .map((row) => row.split('|'))
const strings = new Map(rows.map((row) => [row[0], row]))
const selector = document.querySelector('#language')
const panel = document.querySelector('#languagePanel')
const current = document.querySelector('#currentLanguage')
const choices = [...document.querySelectorAll('#languageMenu button')]
let selected = 0
const bindings = new WeakMap()
function t(key) {
  return strings.get(key)?.[selected] ?? key
}
function bind(node, render) {
  bindings.set(node, render)
  render()
}
export function labelText(key, suffix = '') {
  const node = document.createTextNode('')
  bind(node, () => {
    node.data = (typeof key === 'function' ? key(t) : t(key)) + suffix
  })
  return node
}
export function localize(node, key) {
  node.replaceChildren(labelText(key))
}
export function attributes(el, values) {
  bind(el, () => {
    for (const [name, key] of Object.entries(values))
      el.setAttribute(name, typeof key === 'function' ? key(t) : t(key))
  })
}
function walk(root, visit) {
  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
  )
  do {
    visit(walker.currentNode)
  } while (walker.nextNode())
}
// Called only on fresh static markup, before any participant content is inserted.
export function initializeLabels(root) {
  walk(root, (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const key = node.data.trim().replace(/\s+/g, ' ')
      if (strings.has(key)) {
        const gap = node.nextElementSibling && /\s$/.test(node.data) ? ' ' : ''
        bind(node, () => {
          node.data = t(key) + gap
        })
      }
    } else {
      const values = {}
      for (const name of ['title', 'aria-label', 'placeholder'])
        if (node.hasAttribute(name)) values[name] = node.getAttribute(name)
      if (Object.keys(values).length) attributes(node, values)
    }
  })
}
initializeLabels(document.body)
function updateChoice() {
  const choice = choices[selected]
  current.textContent = choice.textContent
  current.lang = choice.lang
  choices.forEach((button, i) => button.setAttribute('aria-checked', String(i === selected)))
}
updateChoice()

function setOpen(open, focusTrigger = false) {
  panel.hidden = !open
  selector.setAttribute('aria-expanded', String(open))
  if (open) choices[selected].focus()
  else if (focusTrigger) selector.focus({ preventScroll: true })
}

selector.onclick = () => setOpen(panel.hidden)
choices.forEach((button, index) => {
  button.onclick = () => {
    selected = index
    updateChoice()
    applyLanguage()
    setOpen(false, true)
  }
})

const languages = selector.parentElement
function outside(event) {
  if (!panel.hidden && !languages.contains(event.target)) setOpen(false)
}
document.addEventListener('pointerdown', outside)
document.addEventListener('focusin', outside)
document.addEventListener('keydown', (event) => {
  if (panel.hidden) {
    if (event.target === selector && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault()
      setOpen(true)
    }
    return
  }
  if (event.key === 'Escape') {
    event.preventDefault()
    setOpen(false, true)
    return
  }
  if (event.key === 'Tab') return setOpen(false, true)
  const i = choices.indexOf(event.target)
  const step = document.documentElement.dir === 'rtl' ? -1 : 1
  const next = {
    ArrowRight: i + step, ArrowLeft: i - step,
    ArrowDown: i + 2, ArrowUp: i - 2,
    Home: 0, End: choices.length - 1,
  }[event.key]
  if (typeof next === 'number') {
    event.preventDefault()
    choices[(next + choices.length) % choices.length].focus()
  }
})

function applyLanguage() {
  document.documentElement.lang = choices[selected].lang
  document.documentElement.dir = choices[selected].lang === 'ar' ? 'rtl' : 'ltr'
  document.title = t('Psst — Anonymous chat')
  const log = document.querySelector('#log')
  const bottom = log.scrollHeight - log.clientHeight - log.scrollTop < 10
  walk(document.body, (node) => bindings.get(node)?.())
  if (bottom) log.scrollTop = log.scrollHeight
}
