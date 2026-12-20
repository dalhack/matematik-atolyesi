import sys; sys.path.insert(0,'/home/claude/gen')
from lib import *
# ================= İNGİLİZCE 1: FRIENDSHIP + TEEN LIFE =================
u=U("friendship","Friendship & Teen Life","Friendship, Teen Life","E.8.1–2",1,"ingilizce")
S=[skill("E11","friendship","Accepting and refusing invitations","Invitations","E8.1.SP1","Davetleri kabul eder ve kibarca reddeder; özür dileyip gerekçe sunar.",why=["e-invite"]),
   skill("E12","friendship","Describing friends","Describing friends","E8.1.R1","Arkadaşlarını kişilik özellikleriyle betimler; arkadaşlıkla ilgili metinleri anlar."),
   skill("E13","friendship","Likes, dislikes and preferences","Preferences","E8.2.SP1","Hoşlandığı, hoşlanmadığı şeyleri ve tercihlerini ifade eder (I prefer… / I'd rather…).",why=["e-prefer"]),
   skill("E14","friendship","Teen life: routines and opinions","Teen life","E8.2.R1","Gençlerin günlük hayatına ilişkin metinleri anlar; görüş bildirir.",["E13"])]
W_=[why("e-invite","Davet: 'Would you like to come to…?' Kabul: 'Sure, I'd love to.' / 'That sounds great!' Ret: 'Sorry, I can't. I have to…' / 'I'd love to, but…' — Reddederken özür + gerekçe kullanılır.","Kibar ret: özür + gerekçe",
 "Arkadaşlarla plan yaparken ve LGS'deki diyalog sorularında doğru yanıtı seçebilmek için.",
 "İngilizcede doğrudan 'No' demek kaba algılanabilir. Bu yüzden ret cümleleri üç parçadan oluşur: teşekkür ya da üzüntü ('Thanks, but…', 'Sorry…'), ret ('I can't'), gerekçe ('I have to study for my exam'). 'Have to' bir zorunluluğu anlatır ve gerekçe vermek için sık kullanılır.",
 "Bir kapıyı nazikçe kapatmak gibi: kapıyı çarpmadan, 'iyi akşamlar' diyerek kapatırsın. Kibar ret de 'sorry' ve gerekçeyle yumuşatılır.",
 "A: Would you like to come to my birthday party on Saturday? B: I'd love to, but I can't. I have to visit my grandparents.",
 "Davet, teklif ve plan konuşmalarında.",
 "'I'd love to' tek başına kabul anlamına gelir; arkasından 'but' gelirse ret başlar. Cevabı seçerken cümlenin tamamını oku.",
 "'Would you like to…?', 'How about…?', 'Why don't we…?', 'Sorry, I can't', 'I have to…' ifadeleri.",
 ["'I'd love to, but…' cümlesini kabul sanmak.","Reddederken gerekçe vermemek.","'Have to' ile 'want to'yu karıştırmak."]),
 why("e-prefer","'I prefer A to B.' (A'yı B'ye tercih ederim) / 'I'd rather do A than B.' (B yerine A'yı yapmayı tercih ederim). 'Prefer' isim ya da -ing ile, 'would rather' fiilin yalın hâliyle kullanılır.","Prefer to, rather than",
 "Tercihlerini doğru cümle yapısıyla anlatmak ve LGS'de tercih bildiren cümleleri tanımak için.",
 "'Prefer' ardından iki şeyi 'to' ile karşılaştırır: I prefer tea to coffee / I prefer reading to watching TV. 'Would rather' ise 'than' ile karşılaştırır ve fiili yalın kullanır: I'd rather read than watch TV.",
 "Terazi düşün: 'prefer A to B' dediğinde terazinin A tarafı ağır basar; 'to' terazinin ortasındaki ok gibidir.",
 "I prefer swimming to running. = I'd rather swim than run.",
 "Tercih bildiren cümlelerde.",
 "'Prefer' ile 'than' kullanılmaz (I prefer tea than coffee ✗). 'Would rather' ile -ing kullanılmaz (I'd rather swimming ✗).",
 "'prefer', 'rather', 'than', 'to', 'favourite', 'can't stand', 'fond of' ifadeleri.",
 ["'Prefer' ile 'than' kullanmak.","'Would rather' sonrası fiile -ing eklemek.","Karşılaştırmanın yönünü ters anlamak."])]
L=[vlesson("LE1","E11","Kibar ret: Sorry, I can't…",
 {"notr":"Arkadaşın seni hafta sonu sinemaya çağırıyor ama o gün sınavın var. İngilizce olarak hem kibar hem net nasıl reddedersin?",
  "paten":"Your friend invites you to an ice-skating show on Sunday, but you have a training session. How do you say no politely?",
  "arkadaslar":"Your best friend asks: 'Would you like to come to my house tonight?' You can't go. What do you say?"},
 [q("LE1-r1","E12",1,"'She always tells the truth.' Which word describes her?","honest",[("lazy","kavramsal"),("rude","kavramsal"),("selfish","kavramsal")],"Telling the truth","honest = dürüst")],
 "e-invite","Invite: 'Would you like to…?' Accept: 'Sure!', 'I'd love to.', 'That sounds great.' Refuse: 'Sorry, I can't. I have to…', 'I'd love to, but…' + reason.",
 {"problem":"A: 'Would you like to play basketball after school?' — Refuse politely and give a reason.","steps":[
   W("Start softly: 'Sorry,' / 'Thanks, but…'","Yumuşak başlangıç kibarlık göstergesidir."),
   W("Refuse: 'I can't.'","Ret açık olmalı."),
   W("Give a reason: 'I have to help my mother.'","'Have to' zorunluluk bildirir; gerekçe sunar."),
   W("Full answer: 'Sorry, I can't. I have to help my mother.'","Özür + ret + gerekçe.")],
  "check":"Check: 'I'd love to!' alone = accept. 'I'd love to, but I can't…' = refuse."},
 [q("LE1-i1","E11",1,"Which sentence <b>accepts</b> an invitation?","That sounds great! I'd love to.",[("Sorry, I can't.","kavramsal","This refuses."),("I have to study.","kavramsal","This is a reason to refuse."),("I'm afraid I'm busy.","kavramsal","This refuses.")],"Positive answer","'That sounds great! I'd love to.' = kabul."),
  q("LE1-i2","E11",1,"A: Would you like to come to the cinema?<br>B: ________ I have to finish my project.","Sorry, I can't.",[("Yes, of course.","kavramsal","Then why the reason to say no?"),("Sure, why not?","kavramsal"),("That's a great idea!","kavramsal")],"The reason shows B can't go.","'I have to finish my project' → B reddediyor."),
  q("LE1-i3","E13",2,"Choose the correct sentence.","I prefer reading books to watching TV.",[("I prefer reading books than watching TV.","kuralYanlis","prefer … to (not than)"),("I'd rather reading books than watch TV.","kuralYanlis","would rather + yalın fiil"),("I prefer read books to watch TV.","kuralYanlis","prefer + -ing")],"prefer A to B","prefer + -ing … to + -ing"),
  txt("LE1-i4","E11",2,"Complete: 'I'd love to come, ____ I can't. I have a dentist appointment.' (one word)","but",["İki zıt fikri bağlayan kelime"],"'I'd love to, but I can't.' → 'but' (ama).",traps=[("and","kuralYanlis","'and' zıtlık bildirmez.")]),
  q("LE1-i5","E12",3,"Read: 'Ali is my best friend. He never forgets my birthday and he always helps me with my homework. But sometimes he is a bit bossy.' Which is <b>true</b> according to the text?","Ali is helpful but sometimes tells others what to do.",[("Ali never helps his friends.","kavramsal"),("Ali always forgets birthdays.","kavramsal"),("Ali is lazy and selfish.","kavramsal")],["bossy = başkalarına emir vermeyi seven"],"He helps (helpful) and is sometimes bossy (tells others what to do).",dims=("transfer",)),
  q("LE1-i6","E14",3,"Read the survey: 'Most teenagers in our class prefer chatting online to talking on the phone. Only a few of them like reading newspapers.' Which conclusion is <b>correct</b>?","Chatting online is more popular than talking on the phone in this class.",[("All teenagers read newspapers every day.","kavramsal"),("Nobody chats online.","kavramsal"),("Talking on the phone is the most popular activity.","kavramsal")],["prefer A to B → A is more popular"],"'Most prefer chatting online to talking on the phone' → online chat daha popüler.",dims=("transfer","gerekce"))],
 det("LE1-d1","E13",2,"A student's sentence corrections. Which line has the mistake?",["I prefer tea to coffee.","I'd rather walk than take the bus.","I prefer swimming than running."],2,"kuralYanlis","'Prefer' is used with 'to', not 'than'.","I prefer swimming to running.",["prefer … to / would rather … than"],"Line 3."),
 [q("LE1-x1","E11",2,"Your friend says: 'Why don't we go to the park on Saturday?' You agree. What do you say?","Good idea! Let's meet at 10.",[("Sorry, I have to visit my aunt.","kavramsal","This refuses."),("No, I don't think so.","kavramsal"),("I'm afraid I can't.","kavramsal")],"Agreeing","Accepting a suggestion: 'Good idea! Let's…'",dims=("transfer",))],
 [alt("gorsel","Traffic lights","Green: 'Sure! / I'd love to! / That sounds great!' Yellow: 'I'd love to, but…' (careful: this turns into a refusal). Red: 'Sorry, I can't. I have to…'"),
  alt("analoji","Hediye paketi","Kibar ret, bir hediyeyi güzel bir paketle vermek gibidir: içinde 'hayır' vardır ama 'sorry' ve gerekçe paketi onu yumuşatır."),
  alt("adimAdim","Three-step refusal","1) Sorry / Thanks, but… 2) I can't. 3) I have to… (reason)."),
  alt("karsiOrnek","'I'd love to' always yes?","'I'd love to!' = yes. But 'I'd love to, but I'm busy' = no. Don't decide after the first three words; read the whole answer.")],
 [fs("LE1-f1","E11",2,"In a dialogue question, B's answer is missing and the next line says 'Maybe another time then.' <b>First step?</b>",["Dialogue","Next line: 'Maybe another time then.'"],"B's missing answer","Use the line after the gap as a clue",
   [("Use the next line as a clue: 'another time' means B refused.",True,"Yes; the next line shows the answer was a refusal."),("Choose the longest option.","baslangic"),("Translate every word first.","baslangic"),("Pick any positive answer.","kavramsal","The next line shows a refusal.")],"Context clue","Next line → refusal → choose a polite refusal.")])]
I=[q("E1-1","E12",1,"Which word means 'good at listening and understanding others' feelings'?","understanding",[("jealous","kavramsal","kıskanç"),("stubborn","kavramsal","inatçı"),("mean","kavramsal","kaba, cimri")],"anlayışlı","understanding = anlayışlı"),
   q("E1-2","E11",2,"A: How about having a picnic this weekend?<br>B: ________ The weather will be sunny.","That's a great idea!",[("Sorry, I can't stand picnics.","kavramsal"),("I have to stay at home.","kavramsal"),("No, thanks.","kavramsal")],"B gives a positive reason.","'The weather will be sunny' → B agrees."),
   txt("E1-3","E13",2,"Complete with one word: 'I'd ______ stay at home than go out in the rain.'","rather",["would ___ … than"],"I'd rather stay at home than go out.",traps=[("prefer","kuralYanlis","'prefer' ile 'than' ve yalın fiil kullanılmaz.")]),
   q("E1-4","E14",2,"Which sentence is about a <b>teen's opinion</b>?","I think social media takes too much of our time.",[("I wake up at 7 every morning.","kavramsal","routine"),("My school starts at 8:30.","kavramsal","fact"),("I have two brothers.","kavramsal","fact")],"opinion = görüş","'I think…' bir görüş bildirir."),
   q("E1-5","E12",3,"Read: 'A true friend is someone who supports you in bad times, not only in good times.' What does the writer believe?","Real friends stay with you even when things go wrong.",[("Friends are only for fun times.","kavramsal"),("You don't need friends.","kavramsal"),("Good times are more important than friends.","kavramsal")],"supports you in bad times","True friends support you in hard times too.",dims=("transfer",))]
PR=P(("honest","dürüst"),("reliable","güvenilir"),("supportive","destekleyici"),("jealous","kıskanç"),("Would you like to…?","…ister misin?"),("I'd love to.","Çok isterim."),("Sorry, I can't.","Üzgünüm, yapamam."),("I have to…","…zorundayım"),("prefer A to B","A'yı B'ye tercih etmek"),("can't stand","hiç dayanamamak"))
write2(u,S,W_,L,I,PR)
