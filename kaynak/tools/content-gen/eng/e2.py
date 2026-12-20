import sys; sys.path.insert(0,'/home/claude/gen')
from lib import *
# ================= İNGİLİZCE 2: IN THE KITCHEN + ON THE PHONE =================
u=U("kitchen","In the Kitchen & On the Phone","Kitchen, Phone","E.8.3–4",2,"ingilizce")
S=[skill("E21","kitchen","Describing a process (recipes)","Describing a process","E8.3.SP1","Bir süreci sıralama sözcükleriyle (first, then, next, after that, finally) anlatır.",why=["e-process"]),
   skill("E22","kitchen","Kitchen vocabulary","Kitchen vocabulary","E8.3.V1","Mutfak ve yemek yapımıyla ilgili kelimeleri (chop, boil, mix, add, slice) kullanır.",["E21"]),
   skill("E23","kitchen","Phone conversations","Phone conversations","E8.4.SP1","Telefon konuşmasında kalıpları kullanır (Can I speak to…? Hold on, please. Can I leave a message?).",why=["e-phone"]),
   skill("E24","kitchen","Making and following plans on the phone","Phone plans","E8.4.R1","Telefon diyaloglarından plan ve mesaj bilgisini çıkarır.",["E23"])]
W_=[why("e-process","Bir süreci anlatırken sıralama sözcükleri kullanılır: First, … Then, … Next, … After that, … Finally, … Talimatlar emir kipiyle (fiilin yalın hâli) verilir: 'Chop the onions.'","First → Then → Next → Finally",
 "Tarif, deney ya da bir işin adımlarını anlatırken ve LGS'de adımları doğru sıraya koyarken.",
 "Sıralama sözcükleri okuyucuya 'şimdi hangi adımdayız?' bilgisini verir. 'First' her zaman başta, 'Finally' her zaman sonda olur. Talimat cümleleri özne kullanmaz; doğrudan fiille başlar: 'Boil the water. Add the pasta.'",
 "Bir merdiven düşün: First ilk basamak, Finally son basamak; Then, Next, After that aradaki basamaklardır. Basamak atlarsan düşersin.",
 "First, boil some water. Then, add the pasta. Next, cook it for 10 minutes. Finally, serve it with sauce.",
 "Tarifler, deney adımları, kullanım kılavuzları.",
 "'Finally' sürecin ortasında kullanılmaz; 'first' son adımda kullanılmaz. Adımlar mantıklı bir sırada olmalı (pişirmeden önce doğramak gibi).",
 "'first, then, next, after that, finally', 'recipe', 'ingredients', 'chop, slice, boil, mix, add' kelimeleri.",
 ["Talimatlara özne eklemek ('You chop the onions' yerine genellikle 'Chop the onions').","Sıralama sözcüklerini rastgele kullanmak.","'Boil' ile 'fry'ı karıştırmak (haşlamak / kızartmak)."]),
 why("e-phone","Telefonda kalıplar: 'Hello, can I speak to Elif, please?' — 'Speaking.' (Benim.) / 'Hold on, please.' (Bekleyin lütfen.) / 'She isn't available. Can I take a message?' / 'Can I leave a message?'","Telefon kalıpları",
 "Telefon konuşmalarını anlamak ve LGS'deki diyalog tamamlama sorularını çözmek için.",
 "Telefonda yüz yüze olmadığımız için kalıplaşmış ifadeler iletişimi kolaylaştırır. Arayan kişi 'Can I speak to…?' der; aranan kişi telefona gelince 'Speaking' der. Kişi yoksa 'Can I take a message?' (mesaj alabilir miyim?) diye sorulur; arayan da 'Can I leave a message?' (mesaj bırakabilir miyim?) diyebilir.",
 "Telefon konuşmasını bir top oyunu gibi düşün: her kalıp topun karşı tarafa nasıl atılacağını belirler.",
 "A: Hello, can I speak to Mert, please? B: Sorry, he's out. Can I take a message? A: Yes, please tell him to call me back.",
 "Telefon ve mesajlaşma diyaloglarında.",
 "'Take a message' (mesajı alan kişi söyler) ile 'leave a message' (mesajı bırakan kişi söyler) karıştırılmamalı.",
 "'Hold on', 'speaking', 'call back', 'take/leave a message', 'wrong number', 'available' ifadeleri.",
 ["'Take a message' ile 'leave a message'ı karıştırmak.","'Speaking' cevabını anlamamak.","'Call back' (geri aramak) ile 'call on' (uğramak)ı karıştırmak."])]
L=[vlesson("LE2","E21","How to describe a recipe",
 {"notr":"Bir İngiliz arkadaşına en sevdiğin yemeğin tarifini göndermek istiyorsun. Adımları nasıl sıralarsın?",
  "manga":"In a manga cooking scene, the character explains how to make onigiri step by step. Which words show the order of the steps?"},
 [q("LE2-r1","E22",1,"What does 'chop' mean in the kitchen?","to cut into small pieces",[("to cook in hot water","kavramsal","That's 'boil'."),("to put in the oven","kavramsal","That's 'bake'."),("to mix with a spoon","kavramsal","That's 'stir'.")],"doğramak","chop = doğramak")],
 "e-process","Process: First → Then → Next → After that → Finally. Use the imperative: 'Chop…', 'Add…', 'Mix…'.",
 {"problem":"Put the steps for making a cheese sandwich in order.","steps":[
   W("First, take two slices of bread.","İlk adım: malzemeyi hazırla."),
   W("Then, put some butter on the bread.","Ara adım."),
   W("Next, add a slice of cheese.","Ara adım."),
   W("Finally, put the other slice on top and enjoy!","Son adım: 'Finally'.")],
  "check":"Check: Could the steps be in another order? 'Finally' can't come before 'First'."},
 [q("LE2-i1","E21",1,"Which word shows the <b>last</b> step of a recipe?","Finally",[("First","kavramsal"),("Then","kavramsal"),("Next","kavramsal")],"son adım","Finally = son olarak"),
  q("LE2-i2","E22",1,"'Put the eggs in hot water and cook them for 8 minutes.' Which verb describes this?","boil",[("fry","kavramsal","kızartmak (yağda)"),("slice","kavramsal","dilimlemek"),("pour","kavramsal","dökmek")],"sıcak suda pişirmek","boil = haşlamak, kaynatmak"),
  ordr("LE2-i3","E21",2,"Put the steps for making a cup of tea in the correct order.",["Boil some water.","Put a tea bag in a cup.","Pour the hot water into the cup.","Wait for three minutes and remove the tea bag."],"First you need hot water.","Boil → put the tea bag → pour → wait and remove.",label="Top to bottom: first step to last step"),
  q("LE2-i4","E22",2,"'Cut the bread into thin pieces.' Which verb can replace this sentence?","Slice the bread.",[("Boil the bread.","kavramsal"),("Stir the bread.","kavramsal"),("Melt the bread.","kavramsal")],"thin pieces","slice = ince dilimlemek"),
  q("LE2-i5","E21",3,"Read the recipe: 'First, wash and chop the vegetables. Then, heat some oil in a pan. Next, fry the onions until they are golden. After that, add the other vegetables and some salt. Finally, cook for 15 minutes.'<br><br>What do you do <b>right after</b> heating the oil?","Fry the onions.",[("Add salt.","kavramsal","This comes after frying the onions."),("Wash the vegetables.","kavramsal","This is the first step."),("Cook for 15 minutes.","kavramsal","This is the last step.")],["heat the oil → Next → ?"],"Then: heat the oil. Next: fry the onions.",dims=("transfer",)),
  q("LE2-i6","E21",3,"Which instruction is in the <b>wrong</b> place?<br>First, put the cake in the oven. Then, mix the flour, eggs and sugar. Next, pour the mixture into a cake tin. Finally, bake it for 40 minutes.","'First, put the cake in the oven.'",[("'Then, mix the flour, eggs and sugar.'","kavramsal"),("'Next, pour the mixture into a cake tin.'","kavramsal"),("'Finally, bake it for 40 minutes.'","kavramsal")],["Can you put the cake in the oven before mixing the ingredients?"],"You can't put the cake in the oven first; mixing must come first.",dims=("gerekce",))],
 det("LE2-d1","E21",2,"A student's recipe for an omelette. Which line has the mistake?",["First, break two eggs into a bowl.","Finally, mix the eggs with a fork.","Then, cook them in a hot pan."],1,"kuralYanlis","'Finally' shows the last step, but mixing is not the last step; cooking comes after it.","Then, mix the eggs with a fork. Finally, cook them in a hot pan.",["Which word is for the last step?"],"Line 2."),
 [q("LE2-x1","E22",2,"Which item do you need to <b>measure</b> ingredients?","a measuring cup",[("a frying pan","kavramsal"),("a fork","kavramsal"),("an oven","kavramsal")],"ölçmek","a measuring cup = ölçü kabı",dims=("transfer",))],
 [alt("gorsel","Comic strip","Draw four boxes for four steps. Write First, Then, Next, Finally above them and draw the action in each box."),
  alt("analoji","Merdiven","Bir merdivenin basamakları gibi: First en alt basamak, Finally en üst basamak. Basamakları karıştırırsan yemek de karışır."),
  alt("adimAdim","Check list","1) Find the first action (preparing ingredients). 2) Find the cooking actions. 3) Find the last action (serve/eat). 4) Add the sequence words."),
  alt("karsiOrnek","Bake before mixing?","You can't bake a cake before mixing the flour and eggs. Logical order matters more than the words; sequence words only show the order you choose.")],
 [fs("LE2-f1","E21",2,"Mixed-up recipe steps are given and you must order them. <b>First step?</b>",["Five recipe steps"],"Correct order","Find the step that must come first logically",
   [("Find the step about preparing ingredients (washing, cutting) first.",True,"Yes; you prepare before you cook."),("Start with the longest sentence.","baslangic"),("Start with 'Finally'.","kavramsal"),("Translate every word.","baslangic")],"Logic first","Prepare → cook → serve.")])]
I=[q("E2-1","E23",1,"On the phone: 'Can I speak to Zeynep, please?' — 'Speaking.' What does 'Speaking' mean here?","I am Zeynep.",[("Zeynep is not here.","kavramsal"),("Please speak louder.","kavramsal"),("Wrong number.","kavramsal")],"Telefona gelen kişi","'Speaking' = 'Benim.'"),
   q("E2-2","E23",2,"A: Hello, can I speak to Mr. Demir?<br>B: I'm sorry, he's in a meeting. ________<br>A: Yes, please tell him I called.","Can I take a message?",[("Can I leave a message?","kuralYanlis","The caller says 'leave'; B is taking the message."),("Hold on, I'll call you back.","kavramsal"),("You have the wrong number.","kavramsal")],"B mesajı alacak.","'Can I take a message?' is said by the person who answers."),
   txt("E2-3","E23",2,"Complete with one word: 'Hold ___, please. I'll get her.'","on",["Telefonda 'bekleyin'"],"Hold on = Bekleyin.",accept=["on."]),
   q("E2-4","E24",3,"Read the message: 'Hi Can, it's Ece. The science club meeting is not on Monday; it's on Wednesday at 4 pm in the library. Please bring your notebook.' Which is <b>correct</b>?","The meeting is on Wednesday in the library.",[("The meeting is on Monday at 4 pm.","kavramsal","It was changed."),("Can should bring a laptop.","kavramsal","notebook"),("The meeting is at the cinema.","kavramsal")],"Look for the changed information.","'not on Monday; it's on Wednesday … in the library'",dims=("transfer",)),
   q("E2-5","E24",2,"You call your friend but another person answers and says 'Sorry, there's no one called Deniz here.' What happened?","You called the wrong number.",[("Deniz is busy.","kavramsal"),("Deniz will call you back.","kavramsal"),("The line is busy.","kavramsal")],"There's no one with that name","wrong number = yanlış numara")]
PR=P(("chop","doğramak"),("slice","dilimlemek"),("boil","haşlamak, kaynatmak"),("fry","kızartmak"),("stir","karıştırmak (kaşıkla)"),("pour","dökmek"),("ingredients","malzemeler"),("Hold on, please.","Bekleyin lütfen."),("Speaking.","Benim. (telefonda)"),("leave a message","mesaj bırakmak"),("call back","geri aramak"),("wrong number","yanlış numara"))
write2(u,S,W_,L,I,PR)
