const words = (list: string): Set<string> => new Set(list.split(' '))

export const RAW_TAGS: Set<string> = words(
  'nowiki pre math ce chem syntaxhighlight source timeline hiero score templatedata templatestyles graph mapframe maplink inputbox categorytree charinsert imagemap langconvert rss dynamicpagelist phonos section quiz',
)

export const WIKI_TAGS: Set<string> = words('ref references poem gallery indicator')

export const INCLUSION_TAGS: Set<string> = words('includeonly noinclude onlyinclude')

export const HTML_TAGS: Set<string> = words(
  'abbr b bdi bdo big blockquote br caption center cite code data dd del dfn div dl dt em font h1 h2 h3 h4 h5 h6 hr i img ins kbd li link mark meta ol p q rb rp rt rtc ruby s samp small span strike strong sub sup table tbody td tfoot th thead time tr tt u ul var wbr',
)

export const MODIFIERS: Set<string> = words('subst safesubst msgnw msg raw')

export const FUNCTIONS: Set<string> = words(
  'lc uc lcfirst ucfirst urlencode anchorencode fullurl fullurle localurl localurle canonicalurl canonicalurle filepath ns nse formatnum padleft padright plural grammar gender int bidi displaytitle defaultsort defaultsortkey defaultcategorysort pagesincategory pagesincat pagesize protectionlevel protectionexpiry numberingroup numberofpages numberofarticles numberoffiles numberofedits numberofusers numberofadmins numberofactiveusers pagesinnamespace pagesinns pagename pagenamee fullpagename fullpagenamee basepagename basepagenamee rootpagename rootpagenamee subpagename subpagenamee talkpagename talkpagenamee subjectpagename subjectpagenamee articlepagename articlepagenamee namespace namespacee namespacenumber talkspace talkspacee subjectspace subjectspacee articlespace articlespacee revisionid revisionday revisionday2 revisionmonth revisionmonth1 revisionyear revisiontimestamp revisionuser cascadingsources pageid special speciale tag',
)

export const VARIABLES: Set<string> = words(
  '! = CURRENTYEAR CURRENTMONTH CURRENTMONTH1 CURRENTMONTH2 CURRENTMONTHNAME CURRENTMONTHNAMEGEN CURRENTMONTHABBREV CURRENTDAY CURRENTDAY2 CURRENTDOW CURRENTDAYNAME CURRENTTIME CURRENTHOUR CURRENTWEEK CURRENTTIMESTAMP LOCALYEAR LOCALMONTH LOCALMONTH1 LOCALMONTH2 LOCALMONTHNAME LOCALMONTHNAMEGEN LOCALMONTHABBREV LOCALDAY LOCALDAY2 LOCALDOW LOCALDAYNAME LOCALTIME LOCALHOUR LOCALWEEK LOCALTIMESTAMP SITENAME SERVER SERVERNAME SCRIPTPATH STYLEPATH CURRENTVERSION CONTENTLANGUAGE CONTENTLANG DIRMARK DIRECTIONMARK PAGEID PAGELANGUAGE PAGESIZE NUMBEROFPAGES NUMBEROFARTICLES NUMBEROFFILES NUMBEROFEDITS NUMBEROFUSERS NUMBEROFADMINS NUMBEROFACTIVEUSERS PAGENAME PAGENAMEE FULLPAGENAME FULLPAGENAMEE BASEPAGENAME BASEPAGENAMEE ROOTPAGENAME ROOTPAGENAMEE SUBPAGENAME SUBPAGENAMEE TALKPAGENAME TALKPAGENAMEE SUBJECTPAGENAME SUBJECTPAGENAMEE ARTICLEPAGENAME ARTICLEPAGENAMEE NAMESPACE NAMESPACEE NAMESPACENUMBER TALKSPACE TALKSPACEE SUBJECTSPACE SUBJECTSPACEE ARTICLESPACE ARTICLESPACEE REVISIONID REVISIONDAY REVISIONDAY2 REVISIONMONTH REVISIONMONTH1 REVISIONYEAR REVISIONTIMESTAMP REVISIONUSER REVISIONSIZE',
)

export const REDIRECT: RegExp =
  /\s*#(?:redirect|weiterleitung|redirection|redirección|перенаправление|転送|リダイレクト|重定向)(?=\s*(?::\s*)?\[\[)/iy

export const PROTOCOL: RegExp =
  /(?:bitcoin:|ftps?:\/\/|geo:|git:\/\/|gopher:\/\/|https?:\/\/|ircs?:\/\/|magnet:|mailto:|matrix:|mms:\/\/|news:|nntp:\/\/|redis:\/\/|sftp:\/\/|sips?:|sms:|ssh:\/\/|svn:\/\/|tel:|telnet:\/\/|urn:|worldwind:\/\/|xmpp:|\/\/)/iy
