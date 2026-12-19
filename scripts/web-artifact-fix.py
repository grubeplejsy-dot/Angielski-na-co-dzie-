# Przeróbka eksportu web (expo export --platform web z experiments.baseUrl="/zzBASEzz") na stronę w podkatalogu: ścieżki względne, baza ustalana w przeglądarce.
# Potem: przenieś _expo/static/js/web do js/ i usuń podkreślenia z nazw plików (serwer artefaktów nie przyjmuje nazw z "_").
import os,re,sys
root=sys.argv[1]
for dp,_,fs in os.walk(root):
    for f in fs:
        if not f.endswith('.js'): continue
        p=os.path.join(dp,f); s=open(p,encoding='utf-8').read()
        if 'zzBASEzz' not in s: continue
        s=s.replace('\\"/zzBASEzz\\"','\\"\\"')
        s=s.replace('"/zzBASEzz','self.__B+"')
        assert 'zzBASEzz' not in s,(p)
        open(p,'w',encoding='utf-8').write(s)
p=os.path.join(root,'index.html'); s=open(p,encoding='utf-8').read()
s=s.replace('src="/zzBASEzz/','src="./').replace("/zzBASEzz/","./")
boot='<script>(function(){var p=location.pathname.replace(/\\/index\\.html$/,"").replace(/\\/$/,"");self.__B=p;try{history.replaceState(null,"",p+"/"+location.hash)}catch(e){}})();</script>'
s=s.replace('</head>',boot+'</head>',1)
s=s.replace('<title>Angielski na co dzień</title>','<title>Angielski na co dzień</title><meta name="claude:search" content="Aplikacja do nauki angielskiego z lektorem Skalarem: fiszki, quiz, pisownia, scenki z życia, rozmowa z lektorem i lekcja dnia na 15 minut. Polski interfejs, poziomy dla dzieci, początkujących i średnio zaawansowanych.">',1)
assert 'zzBASEzz' not in s
open(p,'w',encoding='utf-8').write(s)
print('ok')
