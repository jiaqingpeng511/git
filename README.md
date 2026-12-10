# BookIME

把本地导入的专业书转换为 Rime 输入法词库，让法律史、医学、计算机等领域的
专业词在输入时更早出现。

第一版面向 Windows 版 WPS：WPS 使用 Windows 输入法，因此 BookIME 通过
小狼毫（Weasel）提供系统级输入增强，不修改 WPS 程序或文档。

## 当前能力

- 导入 UTF-8 TXT 教材
- 清理 BOM、换行、缩进和页码行
- 提取 2 至 8 字中文候选词
- 提高《》中的书名和法规名权重
- 生成全拼和简拼
- 输出 Rime `.dict.yaml`
- 使用 Node.js 内置测试框架验证

## 快速开始

需要 Node.js 20 或更高版本。

```powershell
npm.cmd install
npm.cmd test
node src/cli.js examples/sample-legal-history.txt --output build/bookime.example.dict.yaml
```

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

1. EPUB 和文字型 PDF 导入
2. 人工审核候选词
3. 生成完整 Rime 方案补丁
4. 专业优先模式
5. 安装包与一键撤销
6. 扫描版 PDF/OCR

## 许可证

MIT

