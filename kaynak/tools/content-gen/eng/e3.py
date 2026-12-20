import sys; sys.path.insert(0,'/home/claude/gen')
from lib import *
# ================= İNGİLİZCE 3: THE INTERNET + ADVENTURES =================
u=U("internet","The Internet & Adventures","Internet, Adventures","E.8.5–6",3,"ingilizce")
S=[skill("E31","internet","Internet habits and safety","Internet","E8.5.R1","İnternet alışkanlıkları ve güvenli kullanımıyla ilgili metinleri anlar; öneride bulunur (should / shouldn't).",why=["e-should"]),
   skill("E32","internet","Giving opinions, agreeing and disagreeing","Opinions","E8.5.SP1","Görüş bildirir, katılır ya da katılmaz (I think…, I agree, I don't agree because…).",["E31"]),
   skill("E33","internet","Comparing adventures","Comparatives","E8.6.SP1","Macera sporlarını karşılaştırır (more exciting than, the most dangerous).",why=["e-compare"]),
   skill("E34","internet","Adventure stories and preferences","Adventures","E8.6.R1","Macera deneyimleriyle ilgili metinleri anlar; tercih ve gerekçe bildirir.",["E33"])]
W_=[why("e-should","Tavsiye vermek için 'should + fiil' kullanılır: 'You should use a strong password.' Olumsuz: 'You shouldn't share your password.'","Should: tavsiye ver",
 "İnternet güvenliği gibi konularda öneri verip almayı ve LGS'deki tavsiye cümlelerini anlamak için.",
 "'Should' bir zorunluluk değil, tavsiye bildirir. Ardından fiil yalın hâliyle gelir (should use, should not share). Kişiye göre değişmez: I/you/he/she should…",
 "Bir rehberin yol tabelası gibi: 'Bu yoldan gitmelisin' der ama seni zorlamaz.",
 "You should log out after using a public computer. You shouldn't click on links from strangers.",
 "Öneri, tavsiye ve kural benzeri yönlendirmelerde.",
 "'Should'dan sonra 'to' gelmez (should to use ✗) ve fiil -s almaz (he should uses ✗). Kesin zorunluluk için 'must' ya da 'have to' kullanılır.",
 "'should', 'shouldn't', 'it's a good idea to…', 'never', 'safe', 'password', 'personal information' ifadeleri.",
 ["'Should'dan sonra 'to' kullanmak.","'He should goes' gibi fiile -s eklemek.","'Should' ile 'must'ı aynı güçte sanmak."]),
 why("e-compare","Kısa sıfatlarda: -er than / the -est (fast → faster than → the fastest). Uzun sıfatlarda: more … than / the most … (exciting → more exciting than → the most exciting). Düzensizler: good → better → the best, bad → worse → the worst.","Karşılaştırma: -er/more, -est/most",
 "Macera sporlarını, yerleri, deneyimleri karşılaştırmak ve LGS'deki tablolu soruları yorumlamak için.",
 "İki şey karşılaştırılırken 'than', üç veya daha fazla şey içinden en üstün olan seçilirken 'the … -est / the most' kullanılır. Sıfatın uzunluğu kuralı belirler: tek heceliler -er/-est, iki ve daha çok heceliler çoğunlukla more/most alır.",
 "Bir podyum düşün: iki kişiyi karşılaştırırken 'faster than', podyumun en üstündekini söylerken 'the fastest'.",
 "Rafting is more dangerous than cycling. Skydiving is the most dangerous of all.",
 "İki ya da daha fazla şeyin özelliklerini karşılaştırırken.",
 "'More' ile -er birlikte kullanılmaz (more faster ✗). 'Good' ve 'bad' düzensizdir (gooder ✗).",
 "'than', 'the most', 'the -est', 'better', 'worse', 'as … as' ifadeleri; tablolar.",
 ["'More faster' gibi çift karşılaştırma yapmak.","'The most good' demek.","İki şey için 'the most' kullanmak."])]
L=[vlesson("LE3","E33","Comparing adventures",
 {"notr":"Rafting, yamaç paraşütü ve kaya tırmanışı… Hangisi daha heyecanlı, hangisi en tehlikeli? Bunu İngilizce nasıl söylersin?",
  "paten":"Ice skating, skiing or snowboarding: which one is more difficult? Which one is the most exciting for you?",
  "binicilik":"Horse riding, hiking or canoeing: which one is the most relaxing? Which one is more challenging than the others?"},
 [q("LE3-r1","E31",1,"Which advice is about internet <b>safety</b>?","You shouldn't share your password with anyone.",[("You should eat more vegetables.","kavramsal"),("You should sleep early.","kavramsal"),("You shouldn't drink cold water.","kavramsal")],"password","Şifreni paylaşmamak internet güvenliğidir.")],
 "e-compare","Short adjectives: -er than / the -est. Long adjectives: more … than / the most … Irregular: good → better → best; bad → worse → worst.",
 {"problem":"Compare: bungee jumping (very dangerous), hiking (not dangerous), rafting (dangerous).","steps":[
   W("'Dangerous' is a long adjective → more/most.","Hece sayısına bak: dan-ge-rous (3 hece)."),
   W("Two things: Rafting is more dangerous than hiking.","İki şey → 'more … than'."),
   W("Three or more: Bungee jumping is the most dangerous.","En üstün → 'the most'."),
   W("Opposite: Hiking is the least dangerous.","Tersi: 'the least'.")],
  "check":"Check: Never say 'more dangerouser' or 'the most dangerousest'."},
 [q("LE3-i1","E33",1,"Choose the correct comparative: 'Skydiving is ______ than swimming.'","more exciting",[("excitinger","kuralYanlis","Long adjective → more."),("most exciting","kuralYanlis","Two things → comparative."),("more excitinger","kuralYanlis")],"Long adjective","more exciting than"),
  q("LE3-i2","E33",1,"Choose the correct superlative: 'Mount Everest is ______ mountain in the world.'","the highest",[("the most high","kuralYanlis","Short adjective → -est."),("higher","kuralYanlis","Comparative, not superlative."),("the higher","kuralYanlis")],"Short adjective, superlative","the highest"),
  txt("LE3-i3","E33",2,"Complete: 'My score was bad, but your score was ______ than mine.' (one word)","worse",["bad → ? → worst"],"bad → worse → the worst",traps=[("badder","kuralYanlis","'bad' düzensizdir.")]),
  q("LE3-i4","E32",2,"Which sentence <b>disagrees</b> politely?","I see your point, but I don't think online games are always harmful.",[("I totally agree with you.","kavramsal"),("You're right.","kavramsal"),("That's exactly what I think.","kavramsal")],"'but I don't think'","Polite disagreement: 'I see your point, but…'"),
  q("LE3-i5","E34",3,"Look at the survey (out of 10 students): Rafting: 7 liked it. Camping: 9 liked it. Rock climbing: 4 liked it.<br><br>Which sentence is <b>true</b>?","Camping is the most popular activity.",[("Rock climbing is more popular than rafting.","kavramsal","4 < 7"),("Rafting is the most popular activity.","kavramsal","Camping has 9."),("Rock climbing is the most popular activity.","kavramsal")],["Compare the numbers: 9 > 7 > 4"],"Camping (9) is the most popular; rock climbing (4) is the least popular.",dims=("islem","transfer")),
  q("LE3-i6","E31",3,"Read: 'Cyberbullying is sending hurtful messages to someone online. If you see it, don't reply. Save the messages and tell an adult you trust.' What should you do if someone sends you hurtful messages?","Not answer them, keep the messages and talk to a trusted adult",[("Send hurtful messages back","kavramsal","The text says 'don't reply'."),("Delete everything and tell no one","kavramsal","The text says 'save the messages'."),("Share them on social media","kavramsal")],["Find the three actions in the text."],"don't reply + save the messages + tell an adult you trust",dims=("transfer",))],
 det("LE3-d1","E33",2,"A student's sentences. Which line has the mistake?",["Canoeing is safer than rafting.","Paragliding is the most exciting sport for me.","Bungee jumping is more scarier than skydiving."],2,"kuralYanlis","'Scary' is a short adjective (scary → scarier); 'more' and '-er' can't be used together.","Bungee jumping is scarier than skydiving.",["more + -er?"],"Line 3."),
 [q("LE3-x1","E34",2,"Elif says: 'I'd rather go camping than go rafting because I don't like getting wet.' Which is <b>true</b>?","Elif prefers camping to rafting.",[("Elif loves rafting.","kavramsal"),("Elif likes getting wet.","kavramsal"),("Elif doesn't like camping.","kavramsal")],"would rather A than B","She prefers camping (A) to rafting (B).",dims=("transfer",))],
 [alt("gorsel","Podium","Draw a podium: two people on the ground → 'faster than'. The winner at the top → 'the fastest'."),
  alt("analoji","Merdiven basamakları","fast → faster → the fastest: üç basamaklı bir merdiven. Uzun sıfatlarda basamaklar 'more' ve 'the most' ile çıkılır."),
  alt("adimAdim","Three questions","1) How many things? (2 → comparative, 3+ → superlative) 2) Short or long adjective? 3) Irregular? (good/bad)"),
  alt("karsiOrnek","More faster?","'More faster' is wrong because 'faster' already means 'more fast'. Using both is like saying 'more more fast'.")],
 [fs("LE3-f1","E33",2,"A table shows the prices of three adventure tours and asks 'Which is the cheapest?' <b>First step?</b>",["Table with three prices"],"The cheapest tour","Compare the numbers",
   [("Find the smallest price in the table.",True,"Yes; cheapest = lowest price."),("Find the biggest price.","kavramsal","That's the most expensive."),("Read only the first row.","eksik"),("Translate the tour names.","baslangic")],"Superlative = extreme value","Smallest price → cheapest.")])]
I=[q("E3-1","E31",1,"What does 'download' mean?","to copy a file from the internet to your device",[("to send a file to the internet","kavramsal","That's 'upload'."),("to delete a file","kavramsal"),("to print a file","kavramsal")],"indirmek","download = indirmek"),
   q("E3-2","E31",2,"Which is a <b>safe</b> internet habit?","Using different and strong passwords",[("Sharing your home address on social media","kavramsal"),("Accepting friend requests from strangers","kavramsal"),("Clicking on every link in your emails","kavramsal")],"güvenli","Strong, different passwords keep your accounts safe."),
   txt("E3-3","E31",2,"Complete with one word: 'You ______ not talk to strangers online.'","should",["tavsiye bildiren yardımcı fiil"],"You should not (shouldn't) talk to strangers online. ('must not' de doğru olur; daha güçlü bir yasak bildirir.)",accept=["must"]),
   q("E3-4","E32",2,"Which sentence gives an <b>opinion</b>?","In my opinion, online lessons are very useful.",[("There are 30 students in my class.","kavramsal"),("The internet was invented in the 20th century.","kavramsal"),("I use my tablet every day.","kavramsal")],"görüş","'In my opinion…' introduces an opinion."),
   q("E3-5","E33",3,"Choose the correct sentence.","This is the best adventure book I have ever read.",[("This is the goodest adventure book I have ever read.","kuralYanlis"),("This is the most good adventure book I have ever read.","kuralYanlis"),("This is better adventure book I have ever read.","kuralYanlis")],"good → better → best","good is irregular: the best",dims=("gerekce",))]
PR=P(("download","indirmek"),("upload","yüklemek"),("password","şifre"),("cyberbullying","siber zorbalık"),("You should…","…malısın (tavsiye)"),("I agree.","Katılıyorum."),("I disagree.","Katılmıyorum."),("more exciting than","…den daha heyecanlı"),("the most dangerous","en tehlikeli"),("good → better → best","iyi → daha iyi → en iyi"),("rafting","rafting (botla nehirde iniş)"),("paragliding","yamaç paraşütü"))
write2(u,S,W_,L,I,PR)
