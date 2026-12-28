import { useSyncExternalStore } from 'react'
export const aliases = {
  lahore: 'لاہور',
  islamabad: 'اسلام آباد',
  karachi: 'کراچی',
  murree: 'مری',
  skardu: 'سکردو اسکردو',
  fairy_meadows: 'فیری میڈوز',
  mohenjo_daro: 'موئن جو دڑو',
  peshawar: 'پشاور',
  quetta: 'کوئٹہ',
  multan: 'ملتان',
  faisalabad: 'فیصل آباد',
  rawalpindi: 'راولپنڈی',
  gujranwala: 'گوجرانوالہ',
  sialkot: 'سیالکوٹ',
  hyderabad: 'حیدرآباد',
  sukkur: 'سکھر',
  bahawalpur: 'بہاولپور',
  sargodha: 'سرگودھا',
  abbottabad: 'ایبٹ آباد',
  mardan: 'مردان',
  chiniot: 'چنیوٹ',
  kasur: 'قصور',
  sahiwal: 'ساہیوال',
  nawabshah: 'نواب شاہ',
  mirpur: 'میرپور',
  muzaffarabad: 'مظفرآباد',
  attock: 'اٹک',
  jhelum: 'جہلم',
  mianwali: 'میانوالی',
  larkana: 'لاڑکانہ',
  khairpur: 'خیرپور',
  mastung: 'مستونگ',
  khuzdar: 'خضدار',
  chitral: 'چترال',
  shogran: 'شوگران',
  khunjerab_pass: 'خنجراب',
  astore: 'استور',
  khaplu: 'خپلو',
  shigar: 'شگر',
  passu: 'پسو',
  gulmit: 'گلمت',
  gojal: 'گوجال',
  rakaposhi_basecamp: 'راکاپوشی',
  dir: 'دیر',
  ayubia: 'ایوبیہ',
  nathiagali: 'نتھیا گلی',
  thandiani: 'ٹھنڈیانی',
  hingol_national_park: 'ہنگول',
  kund_malir: 'کنڈ ملیر',
  ormara: 'اورماڑہ',
  astola_island: 'جزیرہ استولا',
  ziarat: 'زیارت',
  thar_desert: 'تھر',
  harappa: 'ہڑپہ',
  taxila: 'ٹیکسلا',
  uch_sharif: 'اوچ شریف',
  makli_necropolis: 'مکلی',
  chaukhandi_tombs: 'چوکنڈی',
  jamrud_fort: 'قلعہ جمرود',
  shalimar_gardens: 'شالامار باغ',
  khyber_pass: 'خیبر',
  gambat: 'گمبٹ',
  chagai: 'چاغی',
  pishin: 'پشین',
  dadu: 'دادو',
  rajanpur: 'راجن پور',
  hunza: 'ہنزہ عطا آباد',
  swat: 'سوات',
  naran_kaghan: 'ناران کاغان',
  gwadar: 'گوادر',
  kalash_valley: 'کیلاش',
  kumrat_valley: 'کمراٹ',
  neelum_valley: 'نیلم',
  siri_paye: 'سری پائے',
  babusar_top: 'بابوسر',
  deosai_plains: 'دیوسائی',
  naltar_valley: 'نلتر',
  phander_valley: 'پھنڈر',
  rama_meadows: 'راما',
  garam_chashma: 'گرم چشمہ',
  bhurban: 'بھوربن',
  gorakh_hill: 'گورکھ ہل',
  bolan_pass: 'بولان',
  kheerthar: 'کیرتھر',
  soon_valley: 'سون',
  cholistan_desert: 'چولستان',
  rohtas_fort: 'قلعہ روہتاس',
  derawar_fort: 'قلعہ دراوڑ',
  bhanbhore: 'بھنبھور',
  ranikot_fort: 'رانی کوٹ',
  takht_i_bahi: 'تخت بھائی',
  baltit_fort: 'قلعہ بلتت',
  altit_fort: 'قلعہ التت',
  katas_raj_temples: 'کٹاس راج',
  hiran_minar: 'ہرن مینار',
  shah_jahan_mosque: 'شاہ جہاں مسجد',
  shrine_of_lal_shahbaz_qalandar: 'لال شہباز قلندر',
  mehergarh: 'مہر گڑھ',
  ganesh_settlement: 'گنیش',
  shekhupura: 'شیخوپورہ',
  kalat: 'قلات',
}
const messages = `View packages|پیکیج دیکھیں|Packages dekhein
View package|پیکیج دیکھیں|Package dekhein
All packages|سب پیکیج|Sab packages
Show more trips|مزید سفر|Mazeed safar
Attabad Lake shore|عطا آباد جھیل کا کنارا|Attabad jheel ka kinara
Boating on Attabad Lake|عطا آباد میں کشتی کی سیر|Attabad mein kashti ki sair
Eastern shoreline|مشرقی کنارا|Mashriqi kinara
Shishkat bend|ششکٹ موڑ|Shishkat mor
A taste of Hunza|ہنزہ کے ذائقے|Hunza ke zaiqay
Gulmit village walk|گلمت کی سیر|Gulmit ki sair
Ondra Poygah|اونڈرا پوئگاہ|Ondra Poygah
Karimabad Bazaar|کریم آباد بازار|Karimabad bazaar
Duikar · Eagle’s Nest|دوئیکر ایگلز نیسٹ|Duikar Eagles Nest
Baltit Fort|قلعہ بلتت|Qila Baltit
Altit Fort|قلعہ التت|Qila Altit
Rakaposhi viewpoint|راکاپوشی کا نظارہ|Rakaposhi ka nazara
Karimabad valley views|وادی کریم آباد کے مناظر|Wadi Karimabad ke manazir
Hussaini Suspension Bridge|حسینی معلق پل|Hussaini muallaq pul
Borith Lake|بوریت جھیل|Borith jheel
Passu Glacier viewpoint|پسو گلیشیئر کا نظارہ|Passu glacier ka nazara
Passu Cones|پسو کی چوٹیاں|Passu ki chotiyan
Naran in the Kaghan Valley|وادی کاغان میں ناران|Wadi Kaghan mein Naran
Babusar Pass|درہ بابوسر|Darra Babusar
Fizagat Park|فضاگٹ پارک|Fizagat park
Malam Jabba|مالم جبہ|Malam Jabba
Lower Kachura Lake|زیریں کچورا جھیل|Zaireen Kachura jheel
Upper Kachura Lake|بالائی کچورا جھیل|Balaai Kachura jheel
Red Fort|لال قلعہ|Laal qila
Pir Chinasi|پیر چناسی|Pir Chinasi
Watch|دیکھیں|Dekhein
Explore|دریافت|Ghoomein
Plan|منصوبہ|Mansuba
Destinations|مقامات|Maqamat
Experience journey|سفر شروع کریں|Safar shuru karein
Aerial tour|فضائی سیر|Fizai sair
Full details|مکمل تفصیل|Poori tafseel
Explore Pakistan|پاکستان کی سیر|Pakistan ki sair
3D map|نقشہ|Naqsha
Search trips|سفر تلاش کریں|Safar dhoondein
Preview in 3D|تھری ڈی سیر|3D sair
Travelers|مسافر|Musafir
Maximum days|زیادہ سے زیادہ دن|Zyada se zyada din
Max listed price · PKR|زیادہ سے زیادہ قیمت · روپے|Zyada se zyada qeemat · PKR
Trip style|سفر کی قسم|Safar ki qisam
Sort by|ترتیب|Tarteeb
All styles|تمام اقسام|Sab aqsam
Nature|قدرتی مناظر|Qudrati manazir
Heritage|ورثہ|Virsa
City|شہر|Shehar
Shortest first|مختصر سفر پہلے|Mukhtasar safar pehle
Lowest price|کم ترین قیمت|Kam tareen qeemat
Any group|کوئی بھی|Koi bhi
Any length|کوئی بھی|Koi bhi
Any price|کوئی بھی|Koi bhi
Plan a trip|سفر بنائیں|Safar banayein
Find your trip|اپنا سفر تلاش کریں|Apna safar dhoondein
Featured|خاص|Khaas
Compare packages|پیکیج کا موازنہ|Muqabla karein
Along the way|راستے میں|Raaste mein
Share|بھیجیں|Bhejein
Pause at sights|مقامات پر رکیں|Jagahon par rukein
All sights|تمام مقامات|Sab maqamat
Map|نقشہ|Naqsha
Continue journey|سفر جاری رکھیں|Safar jaari rakhein
Replay journey|دوبارہ دیکھیں|Dobara dekhein
Terrain|منظر|Manzar
Close|بند کریں|Band karein
Things to see & do|سیر اور سرگرمیاں|Sair aur sargarmiyan
Explore sights|مقامات دیکھیں|Maqamat dekhein
Elevation & time|بلندی اور وقت|Bulandi aur waqt
Food & stays|کھانا اور قیام|Khana aur qiyam
Seasons & weather|موسم|Mausam
Stops & budget|قیام اور بجٹ|Qiyam aur budget
Group size|افراد|Afraad
Per person|فی فرد|Fi fard
Whole group|پورا گروپ|Poora group
Other costs|مزید اخراجات|Mazeed kharchay
Price|قیمت|Qeemat
Minutes|منٹ|Minute
Notes|نوٹ|Yaad dasht
Date|تاریخ|Tareekh
Reset|دوبارہ ترتیب دیں|Dobara banayein
Forecast|موسم دیکھیں|Mausam dekhein
Spring|بہار|Bahaar
Summer|گرمی|Garmi
Autumn|خزاں|Khizaan
Winter|سردی|Sardi
All|سب|Sab
Food|کھانا|Khana
Activity|سرگرمی|Sargarmi
Scenery|مناظر|Manazir
Culture|ثقافت|Saqafat
Play|چلائیں|Chalayein
Pause|روکیں|Rokein
Replay|دوبارہ|Dobara
Discover|دریافت|Dekhein
Packages|پیکیج|Packages
Local feedback|اپنی رائے دیں|Raye dein
Listed highlights|اہم مقامات|Aham maqamat
Included in sample|نمونے میں شامل|Namoonay mein shamil
Estimate|اندازہ|Andaza
Access & costs|رسائی اور اخراجات|Rasai aur kharchay`
const words = new Map(
  messages.split('\n').map((row) => {
    const fields = row.split('|')
    return [fields[0], fields]
  }),
)
let lang = 0
try {
  lang = Number(localStorage.getItem('zt-lang')) || 0
} catch {
  /* private browser */
}
const listeners = new Set()
function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
export function setLang(value) {
  lang = Number(value)
  try {
    localStorage.setItem('zt-lang', value)
  } catch {
    /* session only */
  }
  listeners.forEach((fn) => fn())
}
export function useLang() {
  const index = useSyncExternalStore(subscribe, () => lang)
  return Object.assign((key) => words.get(key)?.[index] || key, {
    index,
    dir: index === 1 ? 'rtl' : 'ltr',
    code: ['en', 'ur', 'ur-Latn'][index],
  })
}
