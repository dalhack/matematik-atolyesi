import sys; sys.path.insert(0,'/home/claude/gen')
from lib import *
# ================= İNGİLİZCE 5: SCIENCE + NATURAL FORCES =================
u=U("science","Science & Natural Forces","Science, Natural Forces","E.8.9–10",5,"ingilizce")
S=[skill("E51","science","Science: inventions and the passive","Inventions, passive","E8.9.SP1","Buluşları ve bilimsel süreçleri anlatır; temel edilgen yapıyı (was invented by) tanır.",why=["e-passive"]),
   skill("E52","science","Science vocabulary and experiments","Science vocabulary","E8.9.V1","Bilim ve deneyle ilgili kelimeleri (experiment, discover, invent, research) kullanır.",["E51"]),
   skill("E53","science","Natural forces: making predictions","Predictions (will)","E8.10.SP1","Doğal afetler ve iklim değişikliği hakkında 'will' ile tahminde bulunur.",why=["e-will"]),
   skill("E54","science","Natural disasters: causes, effects and safety","Natural disasters","E8.10.R1","Doğal afetlerin neden ve sonuçlarını anlatan metinleri anlar; güvenlik önerileri verir.",["E53"])]
W_=[why("e-passive","Edilgen yapı (passive) işi yapandan çok işin kendisini öne çıkarır: 'The telephone was invented by Alexander Graham Bell.' Yapı: was/were + V3 (+ by …).","Passive: buluş öne, bulan arkaya",
 "Bilimsel metinlerde ve buluş hikâyelerinde sık geçen edilgen cümleleri anlamak için.",
 "Etken cümlede özne işi yapan kişidir: 'Bell invented the telephone.' Edilgen cümlede nesne başa geçer ve fiil 'was/were + V3' olur; işi yapan isterse 'by' ile eklenir. Tekil nesnede 'was', çoğulda 'were' kullanılır.",
 "Bir sahne düşün: etken cümlede spot ışığı mucidin üstünde; edilgen cümlede ışık buluşa çevrilir, mucit kenarda durur.",
 "Penicillin was discovered by Alexander Fleming in 1928. Many new medicines were developed after that.",
 "Bilim, tarih ve haber metinlerinde; işi yapan bilinmediğinde ya da önemli olmadığında.",
 "Edilgen yapıda fiil üçüncü hâldedir (V3): invented, discovered, made, built. 'Was invent' ya da 'was invention' yanlıştır.",
 "'was invented by', 'were discovered', 'is made of', 'inventor', 'invention' ifadeleri.",
 ["'Was invent' demek (V3 olmalı).","Çoğul özneyle 'was' kullanmak.","'Invent' (icat etmek) ile 'discover' (keşfetmek) farkını karıştırmak."]),
 why("e-will","Gelecek hakkında tahmin yaparken 'will + fiil' kullanılır: 'Sea levels will rise.' Olumsuz: 'won't'. Emin olmadığımızda: 'might / may' ya da 'I think … will'.","Will: geleceği tahmin et",
 "İklim değişikliği ve doğal afetlerle ilgili tahmin cümlelerini kurmak ve anlamak için.",
 "'Will' kişiye göre değişmez ve ardından fiil yalın gelir: It will rain. Temperatures will increase. Daha az emin olunduğunda 'might' ya da 'may' kullanılır. Tahminin gerekçesi 'because' ile verilir.",
 "Bir hava durumu sunucusunu düşün: 'Yarın yağmur yağacak' (will), 'yağabilir' (might).",
 "If we don't protect forests, more floods will happen. Scientists think the summer will be hotter.",
 "Tahmin, öngörü ve gelecekle ilgili görüşlerde.",
 "'Will'den sonra 'to' ve -s kullanılmaz (will to rain ✗, will rains ✗).",
 "'will', 'won't', 'might', 'I think', 'in the future', 'predict' ifadeleri.",
 ["'Will to' demek.","'It will rains' demek.","Kesinlik ile olasılığı karıştırmak (will vs might)."])]
L=[vlesson("LE5","E54","Natural disasters: what should we do?",
 {"notr":"Deprem, sel, orman yangını… Bu afetlerden önce ve sırasında ne yapmalıyız? İngilizce bir güvenlik broşürü hazırlıyormuş gibi düşün.",
  "arkadaslar":"Your class is preparing an English poster about earthquake safety for the school. What advice will you write?"},
 [q("LE5-r1","E51",1,"Choose the correct sentence.","The light bulb was invented by Thomas Edison.",[("The light bulb was invent by Thomas Edison.","kuralYanlis","was + V3 (invented)"),("The light bulb invented by Thomas Edison.","kuralYanlis","'was' eksik."),("The light bulb were invented by Thomas Edison.","kuralYanlis","Tekil → was")],"was + V3","was invented")],
 "e-will","Natural disasters: before → prepare (emergency kit), during → stay calm and follow safety rules ('Drop, Cover, Hold On' in an earthquake), after → check for injuries and listen to the authorities. Predictions: will / won't / might.",
 {"problem":"Write safety advice for an earthquake.","steps":[
   W("Before: You should prepare an emergency kit with water, a torch and a first aid kit.","Hazırlık: should + fiil."),
   W("During: Drop, cover and hold on. You shouldn't use the lift.","Sırasında: emir kipi ve shouldn't."),
   W("After: Check for injuries and stay away from damaged buildings.","Sonrasında: güvenlik."),
   W("Prediction: If we prepare well, we will be safer.","Tahmin: will.")],
  "check":"Check: Is each piece of advice in the right stage (before, during, after)?"},
 [q("LE5-i1","E54",1,"What should you do <b>during</b> an earthquake?","Drop, cover and hold on.",[("Use the lift to go out quickly.","kavramsal","Never use the lift."),("Run to the balcony.","kavramsal"),("Stand next to the windows.","kavramsal")],"Drop, Cover, Hold On","During an earthquake: drop, cover, hold on."),
  q("LE5-i2","E54",1,"Which natural disaster is caused by too much rain?","flood",[("drought","kavramsal","kuraklık: too little rain"),("earthquake","kavramsal"),("avalanche","kavramsal","çığ: snow")],"sel","flood = sel"),
  q("LE5-i3","E53",2,"Choose the correct prediction.","If we cut down forests, there will be more floods.",[("If we cut down forests, there will are more floods.","kuralYanlis"),("If we cut down forests, there wills be more floods.","kuralYanlis"),("If we cut down forests, there will to be more floods.","kuralYanlis")],"will + base verb","will be"),
  txt("LE5-i4","E53",2,"Complete with one word: 'Scientists think temperatures ______ rise in the future.'","will",["gelecek tahmini"],"temperatures will rise",accept=["might","may"],traps=[("rises","kuralYanlis","Yardımcı fiil gerekli: will rise.")]),
  q("LE5-i5","E54",3,"Read: 'Global warming is melting the ice at the poles. As a result, sea levels are rising and some coastal cities may be in danger in the future.' What is the <b>result</b> of melting ice according to the text?","Rising sea levels",[("Global warming","kavramsal","This is the cause."),("More ice at the poles","kavramsal"),("Fewer coastal cities today","kavramsal","The text says 'may be in danger in the future'.")],["'As a result' introduces the result."],"Cause: global warming → melting ice. Result: rising sea levels.",dims=("transfer","gerekce")),
  q("LE5-i6","E52",3,"Read: 'In 1928, Fleming noticed that a mould killed bacteria in his laboratory. He didn't plan this; it happened by chance. This led to the discovery of penicillin.' Which is <b>true</b>?","Penicillin was discovered by chance.",[("Fleming invented penicillin on purpose.","kavramsal","He didn't plan it."),("Penicillin was discovered in 2028.","kavramsal"),("The mould helped bacteria grow.","kavramsal","It killed bacteria.")],["by chance = tesadüfen"],"He didn't plan it → it was discovered by chance.",dims=("transfer",))],
 det("LE5-d1","E54",2,"A student's safety poster. Which line has the wrong advice?",["Before an earthquake: prepare an emergency bag.","During an earthquake: take the lift to leave the building quickly.","After an earthquake: stay away from damaged buildings."],1,"kavramsal","You should never use the lift during an earthquake; it can stop or fall. Drop, cover and hold on.","During an earthquake: drop, cover and hold on; don't use the lift.",["Is the lift safe in an earthquake?"],"Line 2."),
 [q("LE5-x1","E53",2,"A weather report says: 'There might be thunderstorms tomorrow afternoon.' What does 'might' show?","It is possible but not certain.",[("It is certain.","kavramsal","That would be 'will'."),("It happened yesterday.","kavramsal"),("It is forbidden.","kavramsal")],"olasılık","might = belki, olabilir",dims=("transfer",))],
 [alt("gorsel","Before–During–After","Draw three columns: Before, During, After. Write two safety tips in each column for earthquakes and floods."),
  alt("analoji","Yangın tatbikatı","Okuldaki yangın tatbikatı gibi: önceden plan yapılır, sırasında sakin kalınır, sonrasında toplanma alanında sayım yapılır. Doğal afetlerde de aynı üç aşama vardır."),
  alt("adimAdim","Cause → effect","1) Find the cause (heavy rain). 2) Find the effect (flood). 3) Find the advice (move to higher ground). 4) Use 'because' and 'as a result'."),
  alt("karsiOrnek","Will or might?","'It will rain' means you are sure. 'It might rain' means maybe. If a weather report is not sure, it says 'might', not 'will'.")],
 [fs("LE5-f1","E54",2,"A text about a natural disaster asks 'What is the cause of …?' <b>First step?</b>",["Short text"],"The cause","Find cause–effect signal words",
   [("Look for signal words like 'because', 'due to', 'as a result'.",True,"Yes; these words show cause and effect."),("Choose the first sentence.","baslangic"),("Translate the title only.","eksik"),("Choose the longest option.","baslangic")],"Signal words","because / as a result → cause or effect.")])]
I=[q("E5-1","E52",1,"What does 'experiment' mean?","a scientific test to find out something",[("a famous scientist","kavramsal"),("a kind of medicine","kavramsal"),("a natural disaster","kavramsal")],"deney","experiment = deney"),
   q("E5-2","E51",2,"Choose the correct passive sentence.","The first computers were built in the 1940s.",[("The first computers was built in the 1940s.","kuralYanlis","Çoğul → were"),("The first computers were build in the 1940s.","kuralYanlis","V3: built"),("The first computers built in the 1940s.","kuralYanlis","'were' eksik")],"were + V3","were built"),
   q("E5-3","E52",2,"What is the difference between 'invent' and 'discover'?","You invent something new; you discover something that already exists.",[("They mean exactly the same.","kavramsal"),("You discover machines; you invent planets.","kavramsal"),("Invent is for the past; discover is for the future.","kavramsal")],"icat etmek / keşfetmek","invent = create something new; discover = find something that existed."),
   q("E5-4","E54",2,"What should you do <b>before</b> a flood?","Move valuable things to a higher place.",[("Swim in the flood water.","kavramsal"),("Drive through deep water.","kavramsal"),("Ignore the weather warnings.","kavramsal")],"hazırlık","Before a flood: move valuables up, follow warnings."),
   q("E5-5","E53",3,"Read: 'Experts say that if people use less plastic, the oceans will be cleaner in 20 years.' Which statement is a <b>prediction</b>?","The oceans will be cleaner in 20 years.",[("People use plastic.","kavramsal"),("Experts study the oceans.","kavramsal"),("Plastic is in the oceans now.","kavramsal")],"will = tahmin","'will be cleaner in 20 years' is a prediction.",dims=("gerekce",))]
PR=P(("invent","icat etmek"),("discover","keşfetmek"),("experiment","deney"),("inventor","mucit"),("was invented by","…tarafından icat edildi"),("flood","sel"),("drought","kuraklık"),("earthquake","deprem"),("avalanche","çığ"),("emergency kit","acil durum çantası"),("will","…acak (kesin tahmin)"),("might","…abilir (olasılık)"))
write2(u,S,W_,L,I,PR)
