# 数据来源与许可

本项目的 **应用代码** 使用 GPLv3。词库数据来自不同的公开资料，分别保留其原始许可；以下数据文件不属于 GPLv3 代码部分。

## 英语词库

- 原始词库、词书关系、记忆曲线等来自 2013 年 Windows Phone 版《极速背单词 免费版》的逆向重写工程。
- 多邻国 CEFR A1–C2 词表来自公开的 Duolingo 课程词汇整理。
- 补充释义参考 ECDICT 等公开英语词典数据。

## 日语词库

### 五十音

- 平假名、片假名、浊音、半浊音、拗音及罗马字由本项目生成。

### 新标日 全部词汇

- 数据整理自 <https://github.com/smartsl/biaori>，参考《新版中日交流标准日本语》初级、中级、高级词汇表。
- 仅用于个人日语学习与交流，请支持正版教材。

### JLPT N5–N1

- 词条、读音、词性、中文释义、例句来自 **eggrolls JLPT N1–N5 一万词 v3.5**：
  <https://github.com/5mdld/anki-jlpt-decks>
- 该数据集使用 **CC BY-NC 4.0** 许可，仅限非商业用途，需保留署名。
- JLPT 官方自 2010 年起不再公布词汇表；各级别词汇为社区整理的近似范围，不代表官方考试范围。

## 俄语词库

### TORFL A1–C2

- 词表、中文释义和例句来自开源项目 `saros-cpu/earthworm-main-russia` 的 TORFL A1–C2 资源：
  <https://github.com/saros-cpu/earthworm-main-russia>
- 该项目的词典数据基于 **БКРС 大俄汉词典**（<https://bkrs.info>，可自由使用，注明来源即可）和 **Leeds Russian Frequency List**（CC BY-NC-SA 2.0）。
- 例句来自 **Tatoeba** 俄汉平行语料（CC BY 2.0）及上述项目的整理。
- TORFL 等级为社区整理和频率切分结果，不代表官方考试词表。

## 阿拉伯语词库

### CEFR A1–C2 与综合词汇

- 阿拉伯语词条、转写、中文释义、相关词和例句来自 **Ankenning**：
  <https://github.com/xenohunter/ankenning>
  项目代码使用 **MIT License**，词库数据使用 **CC BY-SA 4.0**。词条和例句由 AI 起草并由社区逐步校对，可能存在错误。
- CEFR 等级参考 **Kelly Project** 阿拉伯语频率表（University of Leeds / University of Gothenburg）：
  <https://ssharoff.github.io/kelly/>，CC BY-NC-SA 2.0。
- 阿拉伯语仅作为个人学习用途，不保证覆盖任何官方考试大纲。

## 法语、西班牙语、葡萄牙语词库

### 综合词汇

- 法语、西班牙语和葡萄牙语的词条、IPA、词性、中文释义、相关词和例句来自 **Ankenning**：
  <https://github.com/xenohunter/ankenning>
- 词库数据使用 **Creative Commons Attribution-ShareAlike 4.0 International（CC BY-SA 4.0）** 许可，署名：Ankenning vocabulary, <https://github.com/xenohunter/ankenning>。
- 词条和例句由 AI 起草并由社区逐步校对，可能存在错误；法语名词标注阴阳性，西语和葡语标注词性。

### 分级词汇（DELF / DALF、DELE、CAPLE）

- 三种语言各有一个综合词汇词书，以及按 CEFR 等级拆分的考试词汇词书：法语对应 DELF A1–B2、DALF C1–C2，西班牙语对应 DELE A1–C2，葡萄牙语对应 CAPLE（ACESSO A1、CIPLE A2、DEPLE B1、DIPLE B2、DAPLE C1、DUPLE C2）。
- 等级划分参考以下标准分级词表；词条本身的释义和例句仍来自 Ankenning，只有同时具备可靠中文释义的词条才会进入分级词书，未匹配到等级的词条只保留在综合词汇词书中：
  - 法语：**FLELex / Beacco** 分级词表（Université catholique de Louvain，CEFRLex 项目），许可为 **CC BY-NC-SA 4.0**：<https://cental.uclouvain.be/cefrlex/flelex/>
  - 西班牙语、葡萄牙语及英语辅助等级：**cefr-vocabulary-dataset**（社区整理的非官方 CEFR 词表，可能包含错误和缺漏）：<https://github.com/Talhakasikci/cefr-vocabulary-dataset>
- 分级词书仅作个人学习用途，不代表任何考试机构的官方词表，也不保证覆盖考试大纲。

## 发音

- 英语、日语、俄语、法语、西班牙语、葡萄牙语在线发音使用有道 `dictvoice` 接口，音频由浏览器直接播放，不经过本项目服务器。日语使用 `le=ja`，俄语使用 `le=ru`，法语使用 `le=fr`，西班牙语使用 `le=es`，葡萄牙语使用 `le=pt`。
- 阿拉伯语不提供有道发音，仅使用浏览器 WebTTS（`ar-SA`）。
- 浏览器语音（WebTTS）由系统语音引擎生成；日语使用 `ja-JP`，俄语使用 `ru-RU`，阿拉伯语使用 `ar-SA`，法语使用 `fr-FR`，西班牙语使用 `es-ES`，葡萄牙语使用 `pt-PT`，英语使用 `en-US` / `en-GB`。

## Manosphere 词库

- 词表来源为用户提供的 `incels.txt`，共整理为 116 个词条。
- 释义按 incel / manosphere 圈内用法编写，部分词条保留用户提供的政治、社会观点；这些内容不代表项目维护者的立场。
- 该词库使用按词书覆盖机制，不修改其他词书中的同名通用词条。
- 用户提供的例句和释义不附带单独的开源许可证；如涉及第三方文本，请以原权利人的许可为准。

## Finance 词库

- 词表与释义为本项目根据用户提供的学习材料整理，共 612 个词条，涵盖宏观、银行、估值、技术指标、TradingView 指标、IBKR 交易、ETF、指数与个股、税则和马克思主义政治经济学。
- 部分英文例句与背景来自 Frontline 纪录片 *Age of Easy Money* 与 *The Retirement Gamble* 的文字记录，仅作简短引用用于语言学习；纪录片文本的版权归原权利人所有。
- 股票代码、ETF 名称、费用率（如 SPYM 0.02%、QQQM 0.15%）和开户政策会变化，书中数值截至 2026 年 12 月，仅作学习示例，不构成投资建议。
- 马克思主义、帝国主义等词条采用马克思主义社群的通行理解；这些是政治经济学观点，不代表项目维护者的立场。
- 该词库使用按词书覆盖机制，不修改其他词书中的同名通用词条。

## 英语专业八级 / SAT / TOEIC 词表

- 英语专业八级（TEM-8）词序与部分音标、释义来自 **mahavivo/english-wordlists** 的《英语专业星标八级词汇》：
  <https://github.com/mahavivo/english-wordlists>
  上游未标注明确许可证；如使用受限，请以原权利人的许可为准。
- SAT 词序与部分中文释义来自 **wamich/english-vocabulary** 的 `7 SAT-乱序.txt`：
  <https://github.com/wamich/english-vocabulary>
  上游未标注明确许可证；如使用受限，请以原权利人的许可为准。
- TOEIC 词序、音标与中文释义来自 **lilinji/English** 的《TOEIC 990分核心词汇.xlsx》：
  <https://github.com/lilinji/English>
  上游未标注明确许可证；如使用受限，请以原权利人的许可为准。
- 这些词表只用于生成词书顺序；缺失的词条已补充进共享英语词典，因此三本词书与其他英语词书使用同一套释义。

## World of Warcraft 词库

- 词表与释义为本项目根据游戏内通用术语、社区用语和 Warcraft Logs 常见说法整理，共 617 个词条。
- 《魔兽世界》、Warcraft Logs 及相关名称、角色和商标归暴雪娱乐及其权利人所有；本项目与暴雪无关联，词条仅用于语言学习。
- 技能、版本和数值会随补丁变化，书中描述截至 2026 年 12 月，不保证与当前游戏完全一致。
- 私人服务器只提及 Nostalrius；未列出或推荐其他私人服务器。
- 该词库使用按词书覆盖机制，不修改其他词书中的同名通用词条。

## Medical 词库

- 词表与释义为本项目根据常见临床术语、患者沟通用语和公开医学常识整理，共 371 个词条，涵盖症状、疾病、COVID-19 与疫苗、牙科、药物、检查与就诊沟通。
- 内容仅用于语言学习，不构成医疗建议、诊断或用药指导；出现健康问题请咨询合格的医疗专业人员。
- 药物、疫苗和医疗器械的商品名归各自权利人所有；书中提及仅为说明用途。
- 医学知识会更新，书中描述截至 2026 年 12 月，具体诊疗请以最新指南和医生意见为准。

## 输入法词库（五笔、小鹤双拼、自然码双拼、English Bingji、空明码）

- **常用汉字 3500 字表**：使用 MIT 许可的常用汉字字表，作为五笔、小鹤双拼、自然码双拼和空明码词书的共同字集。
- **新华字典数据**：汉字拼音与简明释义整理自 **pwxcoo/chinese-xinhua**（<https://github.com/pwxcoo/chinese-xinhua>，MIT License）；部分多音字读音参考 ibus-table 拼音表。词库仅保留简明释义，缺失字（囱、啰、屎、铝）由本项目补充。
- **五笔 86**：编码来自 Rime 五笔 86 词库（`rime/rime-wubi`，LGPLv3）；词条取自常用字表中的单字编码，接受该字在词库中的全部编码，规范答案取最长编码。
- **五笔 98**：编码来自 **yanhuacuo/98wubi**（五笔小筑，<https://github.com/yanhuacuo/98wubi>，Apache License 2.0）；同样接受该字的全部单字编码，规范答案取最长编码。
- **小鹤双拼**：编码规则来自 Rime 小鹤双拼方案（`double_pinyin_flypy`，<https://github.com/rime/rime-double-pinyin>，作者鹤 / 佛振）；由本项目按 `flypy.yaml` 规则推导全部拼音音节编码，拼音练习覆盖 23 个声母与 35 个韵母（只练声母 / 韵母，不收录完整音节），汉字练习覆盖常用 3500 字及其全部读音。
- **自然码双拼**：编码规则来自 Rime 自然码双拼方案（`double_pinyin`，<https://github.com/rime/rime-double-pinyin>，作者佛振）；由本项目按 `double_pinyin.schema.yaml` 规则推导全部拼音音节编码，拼音练习覆盖 23 个声母与 35 个韵母（只练声母 / 韵母，不收录完整音节），汉字练习覆盖常用 3500 字及其全部读音。
- **空明码**：编码与键位来自 **miounet/rime-kmm-big**（<https://github.com/miounet/rime-kmm-big>）；上游仓库未提供明确的 LICENSE 文件（`kmm.LICENSE` 返回 404），如使用受限请以原权利人的许可为准。词条接受该字在词库中的全部大小写敏感编码，规范答案取词库中首次出现的可解码编码，详情中尽量解码为物理键位。
- **English Bingji**：收录 26 个小写英文字母，每个字母的 Bingji 左手键 / 右手键由空明码方案推导（同一字母存在多个合法键位变体时均接受）；按普通键盘依次输入左手键和右手键，不检测同时按键，详情中列出左右手键位。
- 上述输入法词库仅用于输入练习与语言学习；五笔、小鹤双拼、自然码双拼、空明码等输入方案名称归各自作者所有。
