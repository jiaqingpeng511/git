# BookIME MVP 实施计划

## 任务

1. 建立 Node.js ESM 项目和测试命令。
2. 先编写 TXT 导入与文本清理测试。
3. 实现 TXT 读取、换行统一和空白清理。
4. 先编写中文候选词提取测试。
5. 实现 2 至 8 字候选提取、过滤、计分和排序。
6. 先编写拼音测试。
7. 接入 `pinyin-pro` 生成全拼。
8. 先编写 Rime 词典输出测试。
9. 实现 `.dict.yaml` 生成器和 CLI。
10. 添加示例教材文本，执行端到端验证。
11. 运行测试、生成示例词库、检查 Git 差异。
12. 提交并推送到 GitHub。

## 第一轮验证命令

```powershell
npm.cmd test
node src/cli.js --help
node src/cli.js examples/sample-legal-history.txt --output build/bookime.example.dict.yaml
```

## 暂不实现

- WPS 插件
- 自动写入 Rime 用户目录
- PDF、EPUB、OCR
- GUI 和安装包
- 用户选择词条后的在线学习
