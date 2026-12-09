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
  该项目使用 **MIT License**。词条和例句由 AI 起草并由社区逐步校对，可能存在错误。
- CEFR 等级参考 **Kelly Project** 阿拉伯语频率表（University of Leeds / University of Gothenburg）：
  <https://ssharoff.github.io/kelly/>，CC BY-NC-SA 2.0。
- 阿拉伯语仅作为个人学习用途，不保证覆盖任何官方考试大纲。

## 发音

- 英语、日语、俄语在线发音使用有道 `dictvoice` 接口，音频由浏览器直接播放，不经过本项目服务器。日语使用 `le=ja`，俄语使用 `le=ru`。
- 阿拉伯语不提供有道发音，仅使用浏览器 WebTTS（`ar-SA`）。
- 浏览器语音（WebTTS）由系统语音引擎生成；日语使用 `ja-JP`，俄语使用 `ru-RU`，阿拉伯语使用 `ar-SA`，英语使用 `en-US` / `en-GB`。

## Manosphere 词库

- 词表来源为用户提供的 `incels.txt`，共整理为 116 个词条。
- 释义按 incel / manosphere 圈内用法编写，部分词条保留用户提供的政治、社会观点；这些内容不代表项目维护者的立场。
- 该词库使用按词书覆盖机制，不修改其他词书中的同名通用词条。
- 用户提供的例句和释义不附带单独的开源许可证；如涉及第三方文本，请以原权利人的许可为准。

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
