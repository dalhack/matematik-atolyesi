import sys; sys.path.insert(0,'/home/claude/gen')
from lib import *
# ================= İNGİLİZCE 4: TOURISM + CHORES =================
u=U("tourism","Tourism & Chores","Tourism, Chores","E.8.7–8",4,"ingilizce")
S=[skill("E41","tourism","Describing places and travel experiences","Tourism","E8.7.SP1","Gezdiği yerleri betimler, deneyimlerini anlatır ve öneride bulunur.",why=["e-ever"]),
   skill("E42","tourism","Travel vocabulary","Travel vocabulary","E8.7.V1","Seyahatle ilgili kelimeleri (sightseeing, accommodation, souvenir, guided tour) kullanır.",["E41"]),
   skill("E43","tourism","Chores: have to / don't have to","Chores, have to","E8.8.SP1","Ev işlerini ve sorumlulukları 'have to / don't have to / must' ile anlatır.",why=["e-haveto"]),
   skill("E44","tourism","Expressing likes and complaints about chores","Chores opinions","E8.8.R1","Ev işleriyle ilgili hoşlanma, şikâyet ve görüş bildiren metinleri anlar.",["E43"])]
W_=[why("e-ever","Deneyim sorarken: 'Have you ever been to Antalya?' — 'Yes, I have.' / 'No, I haven't.' Daha önce yapılmış ama zamanı belli olmayan deneyimler için have/has + V3 kullanılır.","Have you ever…? : hayatındaki deneyimler",
 "Gezi ve deneyimlerden söz etmek; LGS'deki 'Have you ever…?' diyaloglarını anlamak için.",
 "'Ever' (hiç, şimdiye kadar) hayatın herhangi bir anını kapsar; bu yüzden belirli bir zaman söylenmez. Belirli bir zaman verilirse (last summer, in 2023) geçmiş zaman kullanılır: 'I went to Antalya last summer.'",
 "Bir yolculuk haritası düşün: 'Have you ever been…?' haritada o şehrin işaretli olup olmadığını sorar; 'When did you go?' ise ne zaman gittiğini.",
 "A: Have you ever visited Cappadocia? B: Yes, I have. I went there last year. It was amazing!",
 "Deneyim, gezi ve hayattaki ilkler hakkında konuşurken.",
 "'Have you ever been to…?' (gidip dönmüş müsün?) ile 'Have you ever gone to…?' farklıdır; deneyim sorarken 'been' kullanılır. Belirli zaman ifadesiyle (yesterday, last week) 'have + V3' kullanılmaz.",
 "'Have you ever…?', 'never', 'been to', 'Yes, I have / No, I haven't' ifadeleri.",
 ["'Have you ever went…?' demek (V3: gone/been).","Belirli bir zamanla 'have been' kullanmak (I have been there last year ✗).","'Yes, I did' ile cevap vermek ('Yes, I have' olmalı)."]),
 why("e-haveto","'Have to' zorunluluk bildirir: 'I have to clean my room.' 'Don't have to' zorunlu olmadığını bildirir: 'I don't have to cook.' (Yapmasan da olur.) 'Mustn't' ise yasak bildirir.","Have to = zorunlu; don't have to = gerek yok",
 "Ev işleri ve sorumluluklar hakkında konuşurken; 'don't have to' ile 'mustn't' arasındaki farkı anlamak için.",
 "'Have to' kişiye göre çekimlenir: I/you/we/they have to; he/she has to. Olumsuzu 'don't/doesn't have to' — anlamı 'yasak' değil 'gerek yok'tur. 'Mustn't' ise kesin yasaktır: 'You mustn't touch the hot oven.'",
 "'Have to' bir ödev listesindeki zorunlu maddeler; 'don't have to' isteğe bağlı maddeler; 'mustn't' ise kırmızı ile çizilmiş yasaklar gibidir.",
 "I have to do the dishes every evening. My brother has to take out the rubbish. We don't have to iron our clothes; Mum does it.",
 "Sorumluluk, kural ve zorunluluk anlatırken.",
 "'Don't have to' ile 'mustn't' aynı değildir: 'You don't have to come.' (Gelmesen de olur.) / 'You mustn't come.' (Gelmen yasak.)",
 "'have to', 'has to', 'don't have to', 'doesn't have to', 'chores', 'responsible for' ifadeleri.",
 ["'He have to' demek (has to olmalı).","'Don't have to' anlamını yasak sanmak.","'Has to' ile fiile -s eklemek (has to cleans ✗)."])]
L=[vlesson("LE4","E43","Chores: have to or don't have to?",
 {"notr":"Evde hangi işler senin sorumluluğunda? Hangilerini yapmak zorundasın, hangilerini yapmasan da olur? İngilizce nasıl anlatırsın?",
  "binicilik":"At bakımında bazı işler zorunlu (feeding the horse), bazıları değil (braiding its mane). Which ones do you have to do?"},
 [q("LE4-r1","E44",1,"Which one is a household chore?","doing the laundry",[("playing football","kavramsal"),("watching a film","kavramsal"),("going shopping for fun","kavramsal")],"ev işi","doing the laundry = çamaşır yıkamak")],
 "e-haveto","have to / has to = zorunluluk; don't / doesn't have to = gerek yok; mustn't = yasak.",
 {"problem":"Ece: 'I make my bed every morning. My mum says it's my job. But I can sleep late on Sundays.' Write sentences with have to / don't have to.","steps":[
   W("'It's my job' → zorunluluk.","Sorumluluk = have to."),
   W("Ece has to make her bed every morning.","Üçüncü tekil kişi → has to."),
   W("'I can sleep late on Sundays' → Pazar günü erken kalkma zorunluluğu yok.","Zorunluluk yok = don't have to."),
   W("Ece doesn't have to get up early on Sundays.","Olumsuz üçüncü tekil → doesn't have to.")],
  "check":"Check: 'Ece mustn't get up early on Sundays' would mean it's forbidden — that's wrong."},
 [q("LE4-i1","E43",1,"Choose the correct sentence.","My sister has to feed the cat.",[("My sister have to feed the cat.","kuralYanlis","she → has to"),("My sister has to feeds the cat.","kuralYanlis","has to + yalın fiil"),("My sister having to feed the cat.","kuralYanlis")],"she/he → has to","has to + base verb"),
  q("LE4-i2","E43",1,"'You don't have to help me.' What does it mean?","It isn't necessary for you to help me.",[("You must not help me.","kavramsal","That's a prohibition."),("You must help me.","kavramsal"),("You helped me yesterday.","kavramsal")],"gerek yok","don't have to = gerek yok"),
  txt("LE4-i3","E43",2,"Complete with one word: 'Tom ______ to take out the rubbish every day. It's his job.'","has",["Tom = he"],"Tom has to take out the rubbish.",traps=[("have","kuralYanlis","he/she/it → has")]),
  q("LE4-i4","E44",2,"Read: 'I don't mind vacuuming, but I really hate ironing.' Which is <b>true</b>?","The speaker doesn't like ironing at all.",[("The speaker loves ironing.","kavramsal"),("The speaker hates vacuuming.","kavramsal","'don't mind' = sakıncası yok"),("The speaker never does any chores.","kavramsal")],"don't mind / hate","He/she doesn't mind vacuuming but hates ironing."),
  q("LE4-i5","E43",3,"Look at the chore chart: Mert — wash the dishes (every day), water the plants (Saturday). Duru — set the table (every day), walk the dog (Sunday).<br><br>Which sentence is <b>correct</b>?","Duru doesn't have to water the plants.",[("Mert has to walk the dog on Sunday.","kavramsal","That's Duru's job."),("Duru has to wash the dishes every day.","kavramsal","That's Mert's job."),("Mert doesn't have to wash the dishes.","kavramsal","It's his daily job.")],["Find each person's chores in the chart."],"Watering the plants is Mert's job, so Duru doesn't have to do it.",dims=("transfer","islem")),
  q("LE4-i6","E43",3,"Which sentence is a <b>prohibition</b> (yasak)?","You mustn't use your phone during the exam.",[("You don't have to bring a pencil; we have extra.","kavramsal","Not necessary, not forbidden."),("You have to arrive at 9 o'clock.","kavramsal","Obligation."),("You should read the questions carefully.","kavramsal","Advice.")],["mustn't vs don't have to"],"mustn't = yasak",dims=("gerekce",))],
 det("LE4-d1","E43",2,"A student writes about chores. Which line has the mistake?",["I have to make my bed every morning.","My father doesn't have to cook on weekdays; my mother cooks.","My brother have to clean the bathroom on Saturdays."],2,"kuralYanlis","'My brother' = he → 'has to'.","My brother has to clean the bathroom on Saturdays.",["he/she → ?"],"Line 3."),
 [q("LE4-x1","E43",2,"At a summer camp: 'Breakfast is at 8. Arriving late is not allowed. Joining the morning yoga is optional.' Which is correct?","Campers don't have to join the morning yoga.",[("Campers mustn't have breakfast.","kavramsal"),("Campers don't have to arrive on time for breakfast.","kavramsal","Being late is not allowed."),("Campers have to do yoga every morning.","kavramsal","It's optional.")],"optional = isteğe bağlı","Optional → don't have to.",dims=("transfer",))],
 [alt("gorsel","Three colours","Green list: have to (zorunlu). Yellow list: don't have to (isteğe bağlı). Red list: mustn't (yasak). Write your chores in the right list."),
  alt("analoji","Okul kuralları","Okula üniforma giymek 'have to', okul kantininden alışveriş yapmak 'don't have to', sınıfta koşmak 'mustn't' gibidir."),
  alt("adimAdim","Choose the right one","1) Is it necessary? → have to. 2) Is it not necessary? → don't have to. 3) Is it forbidden? → mustn't. 4) He/she? → has to / doesn't have to."),
  alt("karsiOrnek","Don't have to = mustn't?","'You don't have to come to my party' means it's OK if you don't come. 'You mustn't come to my party' means you are not allowed to come. Very different!")],
 [fs("LE4-f1","E43",2,"A chore chart is given and you must find the correct 'have to / don't have to' sentence. <b>First step?</b>",["Chore chart","Four sentences"],"Correct sentence","Match each person with their chores",
   [("Check each person's chores in the chart before reading the options.",True,"Yes; then compare each sentence with the chart."),("Choose the sentence with 'must'.","baslangic"),("Read only the first row.","eksik"),("Choose the longest sentence.","baslangic")],"Chart first","Person → chores → have to / don't have to.")])]
I=[q("E4-1","E41",1,"A: Have you ever been to Istanbul?<br>B: ________ I went there last summer.","Yes, I have.",[("No, I haven't.","kavramsal","Then 'I went there' doesn't fit."),("Yes, I did.","kuralYanlis","'Have you…?' → 'Yes, I have.'"),("No, I didn't.","kavramsal")],"B went there.","'Have you ever…?' → 'Yes, I have.'"),
   q("E4-2","E42",2,"What is a 'souvenir'?","something you buy to remember a place you visited",[("a hotel room","kavramsal"),("a travel ticket","kavramsal"),("a tour guide","kavramsal")],"hatıra eşyası","souvenir = hediyelik eşya, hatıra"),
   q("E4-3","E42",2,"Which word means 'a place to stay during your holiday' (hotel, hostel, etc.)?","accommodation",[("sightseeing","kavramsal","visiting famous places"),("luggage","kavramsal","bags"),("destination","kavramsal","the place you travel to")],"konaklama","accommodation = konaklama yeri"),
   q("E4-4","E41",3,"Read: 'Pamukkale is famous for its white travertines. You can walk barefoot on them and swim in the ancient pool. The best time to visit is spring.' Which question <b>cannot</b> be answered from the text?","How much is the entrance ticket?",[("What is Pamukkale famous for?","kavramsal","white travertines"),("What can you do there?","kavramsal","walk barefoot, swim"),("When is the best time to visit?","kavramsal","spring")],"Look for information that isn't in the text.","The text gives no price information.",dims=("transfer",)),
   txt("E4-5","E44",2,"Complete with one word: 'I don't ______ doing the dishes. It's quite relaxing.' (= I'm OK with it)","mind",["don't ___ = sakıncası yok"],"I don't mind doing the dishes.",accept=["mind."])]
PR=P(("sightseeing","gezip görme"),("souvenir","hediyelik eşya"),("accommodation","konaklama yeri"),("guided tour","rehberli tur"),("Have you ever been to…?","Hiç …a gittin mi?"),("do the laundry","çamaşır yıkamak"),("do the dishes","bulaşık yıkamak"),("take out the rubbish","çöpü çıkarmak"),("have to","zorunda olmak"),("don't have to","gerek yok"),("mustn't","yasak"),("I don't mind…","…ın sakıncası yok"))
write2(u,S,W_,L,I,PR)
