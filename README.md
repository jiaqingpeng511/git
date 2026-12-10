# BookIME

把本地导入的专业书转换为 Rime 输入法词库，让法律史、医学、计算机等领域的
专业词在输入时更早出现。

第一版面向 Windows 版 WPS：WPS 使用 Windows 输入法，因此 BookIME 通过
小狼毫（Weasel）提供系统级输入增强，不修改 WPS 程序或文档。

## 当前能力

- 导入 UTF-8 TXT 教材
- 使用 Windows 自带简体中文 OCR 处理扫描版 PDF
- 清理 BOM、换行、缩进和页码行
- 提取 2 至 8 字中文候选词
- 提高《》中的书名和法规名权重
- 生成全拼和简拼
- 输出 Rime `.dict.yaml`
- 输出小狼毫 `custom_phrase.txt`
- 使用人工种子词保证重点术语优先出现
- 从教材解释句中生成候选词右侧注释
- 生成“词＋教材释义”候选，方便直接插入 WPS
- 使用 Node.js 内置测试框架验证

## 快速开始

需要 Node.js 20 或更高版本。

```powershell
npm.cmd install
npm.cmd test
node src/cli.js examples/sample-legal-history.txt --output build/bookime.example.dict.yaml
```

## 扫描版 PDF

Windows 版可以先把扫描 PDF 逐页 OCR 到本地文本目录：

```powershell
powershell -ExecutionPolicy Bypass -File scripts/ocr-pdf.ps1 `
  -InputPdf "D:\books\book.pdf" `
  -OutputDirectory "D:\bookime-data\book-ocr" `
  -PageStart 1 `
  -PageEnd 20
```

确认前 20 页质量无误后，把 `-PageEnd` 改为 PDF 总页数。OCR 结果只在本地保存。

随后可以直接把 OCR 页面目录交给 BookIME：

```powershell
node src/cli.js "D:\bookime-data\book-ocr" --output build/bookime.dict.yaml
```

可以用种子词文件保证书内重点概念稳定进入候选：

```powershell
node src/cli.js "D:\bookime-data\book-ocr" `
  --seed "D:\bookime-data\seed.txt" `
  --format custom_phrase `
  --output "D:\bookime-data\custom_phrase.bookime.txt"
```

种子词文件每行一个词，以 `#` 开头的行会被忽略。安装到小狼毫前会备份已有
`custom_phrase.txt`，并保留其中不属于 BookIME 的个人词条：

```powershell
powershell -ExecutionPolicy Bypass -File scripts/install-custom-phrase.ps1 `
  -Source "D:\bookime-data\custom_phrase.bookime.txt"
```

## 候选词释义

BookIME 可以从 OCR 目录中查找“所谓 X”“X 是指”“称作 X”等解释句，并生成
Lua 候选注释：

```powershell
node src/definitions-cli.js "D:\bookime-data\book-ocr" `
  "D:\bookime-data\custom_phrase.bookime.txt" `
  --start-page 39 `
  --end-page 372 `
  --output "D:\bookime-data\bookime_defs.lua" `
  --json "D:\bookime-data\bookime_defs.json"
```

安装释义模块前会备份 `rime.lua`、方案补丁和已有释义文件：

```powershell
powershell -ExecutionPolicy Bypass -File scripts/install-definitions.ps1 `
  -DefinitionsLua "D:\bookime-data\bookime_defs.lua"
```

部署后输入“鞫谳分司”等词时，候选词右侧会显示教材中的简短解释。

对于“七出三不去”这类总称，可以用术语表补充分项内容：

```text
七出三不去	七出：无子、淫佚、不事舅姑、口舌、盗窃、妒忌、恶疾；三不去：有所娶无所归、与更三年丧、前贫贱后富贵。
```

把术语表传给释义生成器后，再生成带释义的候选：

```powershell
node src/cli.js "D:\bookime-data\book-ocr" `
  --start-page 39 `
  --end-page 372 `
  --seed "D:\bookime-data\seed.txt" `
  --definitions-json "D:\bookime-data\bookime_defs.json" `
  --format custom_phrase `
  --output "D:\bookime-data\custom_phrase.bookime.txt"
```

候选框中会同时出现普通词和“词＋释义”。直接选择普通词只输入术语；选择“词＋
释义”则会把解释一并写入 WPS。

`custom_phrase` 同时包含分词拼音和连续拼音，例如“十恶”既有 `shi e`，也有
`shie`，避免完整输入时匹配不到。

生成的词库示例：

```yaml
唐律疏议	tang lv shu yi	122.4000
中国法律史	zhong guo fa lv shi	23.2000
礼法合一	li fa he yi	22.4000
```

## 查看帮助

```powershell
node src/cli.js --help
```

## 输出到 Rime

当前版本只生成词库文件，不会自动修改 Rime 配置。后续版本将支持备份、部署和
一键撤销，避免覆盖用户已有词库。

## 隐私与版权

- 书籍只在本地处理，不上传。
- 仓库不包含受版权保护的教材全文。
- 示例文本为本项目自写内容，只用于测试。
- 请自行确认导入材料的复制和使用权限。

## 路线图

1. EPUB 导入
2. 图形化人工审核候选词
3. 完整 Rime 方案补丁
4. 普通/专业优先模式切换
5. 安装包与一键撤销

## 许可证

MIT

