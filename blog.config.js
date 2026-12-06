// ע: process.env.XX��Vercel�Ļ������������÷�ʽ����https://docs.tangly1024.com/article/how-to-config-notion-next#c4768010ae7d44609b744e79e2f9959a

const BLOG = {
  API_BASE_URL: process.env.API_BASE_URL || 'https://www.notion.so/api/v3', // APIĬ�������ַ,�������ó��Լ��ĵ�ַ���磺https://[xxxxx].notion.site/api/v3
  // Important page_id������Duplicate Template from  https://tanghh.notion.site/02ab3b8678004aa69e9e415905ef32a5
  NOTION_PAGE_ID:
    process.env.NOTION_PAGE_ID ||
    '42eded566a308129ac6ffbf516cb9034',
  THEME: process.env.NEXT_PUBLIC_THEME || 'jiajia', // ��ǰ���⣬��themes�ļ����¿��ҵ�����֧�ֵ����⣻�������ƾ����ļ����������� claude,endspace,example,fukasawa,fuwari,gitbook,heo,hexo,landing,matery,medium,next,nobelium,plog,simple
  LANG: process.env.NEXT_PUBLIC_LANG || 'zh-CN', // e.g 'zh-CN','en-US'  see /lib/lang.js for more.
  SINCE: process.env.NEXT_PUBLIC_SINCE || 2026, // e.g if leave this empty, current year will be used.

  PSEUDO_STATIC: process.env.NEXT_PUBLIC_PSEUDO_STATIC || false, // α��̬·������������������URL���� .html ��β��
  NEXT_REVALIDATE_SECOND: process.env.NEXT_PUBLIC_REVALIDATE_SECOND || 60, // ���»����� ��λ(��)����ÿ��ҳ����60��Ĵ���̬�ڡ����ڼ����۶��ٴη��ʶ�����ץȡnotion���ݣ������ֵ�����ڽ�ʡVercel��Դ��ͬʱ�����������ʣ���Ҳ��ʹ���¸������ӳ١�
  REVALIDATION_TOKEN: process.env.REVALIDATION_TOKEN || '', // On-Demand Revalidation Token�����ú��ͨ�� POST /api/revalidate ����ˢ��ҳ�滺�棨��� Notion ���ݸ����ӳ����⣩
  APPEARANCE: process.env.NEXT_PUBLIC_APPEARANCE || 'light', // ['light', 'dark', 'auto'], // light �ռ�ģʽ �� darkҹ��ģʽ�� auto����ʱ��������Զ�ҹ��ģʽ
  APPEARANCE_DARK_TIME: process.env.NEXT_PUBLIC_APPEARANCE_DARK_TIME || [18, 6], // ҹ��ģʽ����ʱ�䣬falseʱ�رո���ʱ���Զ��л�ҹ��ģʽ

  AUTHOR: process.env.NEXT_PUBLIC_AUTHOR || 'shawang091', // �����ǳ� ���� tangly1024
  BIO: process.env.NEXT_PUBLIC_BIO || '��¼ѧϰ������', // ���߼��
  LINK: process.env.NEXT_PUBLIC_LINK || 'https://tangly1024.com', // ��վ��ַ
  KEYWORDS: process.env.NEXT_PUBLIC_KEYWORD || 'Notion, ����', // ��վ�ؼ��� Ӣ�Ķ��Ÿ���
  BLOG_FAVICON: process.env.NEXT_PUBLIC_FAVICON || '/favicon.ico', // blog favicon ����, Ĭ��ʹ�� /public/favicon.ico��֧������ͼƬ���� https://img.imesong.com/favicon.png
  BEI_AN: process.env.NEXT_PUBLIC_BEI_AN || '', // ������ ��ICP��XXXXXX
  BEI_AN_LINK: process.env.NEXT_PUBLIC_BEI_AN_LINK || 'https://beian.miit.gov.cn/', // ������ѯ���ӣ���������ȱ��ȱ�������������д
  BEI_AN_GONGAN: process.env.NEXT_PUBLIC_BEI_AN_GONGAN || '', // ���������ţ����� '�㹫������3xxxxxxxx8��'

  // RSS����
  ENABLE_RSS: process.env.NEXT_PUBLIC_ENABLE_RSS || true, // �Ƿ���RSS���Ĺ���

  // ������������
  // ԭ�����ļ��������Ҳ��������˶����õ����ʴ˽����ò�ֵ�/conf/Ŀ¼��, �����ҵ���Ӧ�ļ����޸ļ���
  ...require('./conf/comment.config'), // ���۲��
  ...require('./conf/contact.config'), // ������ϵ��ʽ����
  ...require('./conf/post.config'), // �������б�����
  ...require('./conf/analytics.config'), // վ�����ͳ��
  ...require('./conf/image.config'), // ��վͼƬ�������
  ...require('./conf/font.config'), // ��վ����
  ...require('./conf/right-click-menu'), // �Զ����Ҽ��˵��������
  ...require('./conf/code.config'), // ��վ�������ʽ
  ...require('./conf/animation.config'), // ��Ч����Ч��
  ...require('./conf/widget.config'), // ��������ҳ�ϵĹҼ�������ͷ�������Ҽ������ֲ�������
  ...require('./conf/ad.config'), // ���Ӫ�ղ��
  ...require('./conf/plugin.config'), // ������������� algoliaȫ������
  ...require('./conf/ai.config'), // AI ������ã�AIժҪ��AI��������˵ȣ�
  ...require('./conf/performance.config'), // �����Ż�����
  ...require('./conf/top-tag.config'), // �ö�����ȫ������

  // �߼��÷�
  ...require('./conf/layout-map.config'), // ·���벼��ӳ���Զ��壬�����Զ����ض�·�ɵ�ҳ�沼��
  ...require('./conf/notion.config'), // ��ȡnotion���ݿ���ص���չ���ã������Զ����ͷ
  ...require('./conf/dev.config'), // ����������ʱ��Ҫ��ע������

  // �Զ����ⲿ�ű����ⲿ��ʽ
  CUSTOM_EXTERNAL_JS: [''], // e.g. ['http://xx.com/script.js','http://xx.com/script.js']
  CUSTOM_EXTERNAL_CSS: [''], // e.g. ['http://xx.com/style.css','http://xx.com/style.css']

  // �Զ���˵�
  CUSTOM_MENU: process.env.NEXT_PUBLIC_CUSTOM_MENU || true, // ֧��Menu���͵Ĳ˵��������3.12�汾ǰ��Page����

  // �����б��������
  CAN_COPY: process.env.NEXT_PUBLIC_CAN_COPY || true, // �Ƿ���������ҳ������ Ĭ���������������Ϊfalse����ȫջ��ֹ�������ݡ�

  ...require('./conf/techgrow.config'), // ���ںŵ��������TechGrow��

  // �������� �Ƿ�ת(�����,�ұ���) ��֧������: hexo next medium fukasawa example
  LAYOUT_SIDEBAR_REVERSE:
    process.env.NEXT_PUBLIC_LAYOUT_SIDEBAR_REVERSE || false,

  // ��ӭ�����Ч��,Hexo,Matery����֧��, Ӣ�Ķ��Ÿ��������ӭ�
  GREETING_WORDS:
    process.env.NEXT_PUBLIC_GREETING_WORDS ||
    'Hi������һ������Ա, Hi������һ������,Hi������һ���ɷ���,��ӭ�����ҵĲ���??',

  // uuid�ض����� slug
  UUID_REDIRECT: process.env.UUID_REDIRECT || false
}

module.exports = BLOG

