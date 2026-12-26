export const SCENARIO_DOC_LOCALES = ['en', 'zh-CN', 'ru-RU', 'ja-JP', 'vi-VN', 'fr-FR', 'de-DE', 'es-ES'] as const
export type ScenarioDocLocale = (typeof SCENARIO_DOC_LOCALES)[number]

export const SCENARIO_SLUGS = ['campaign-assets', 'receipt-ocr', 'product-asset-pipeline'] as const
export type ScenarioSlug = (typeof SCENARIO_SLUGS)[number]
export type ScenarioTranslationLocale = Exclude<ScenarioDocLocale, 'en'>

export interface ScenarioTranslationRevision {
  translationRevision: string
  sourceRevision: string
  reviewedAt: string
}

export interface ScenarioRevision {
  sourceRevision: string
  sourceVerifiedAt: string
  translations: Record<ScenarioTranslationLocale, ScenarioTranslationRevision>
}

export interface ScenarioSiteCopy {
  nativeName: string
  htmlLang: string
  ogLocale: string
  docsLabel: string
  scenariosLabel: string
  languageLabel: string
  indexTitle: string
  indexDescription: string
  indexIntro: string
  readLabel: string
  whenTitle: string
  inputsTitle: string
  outputsTitle: string
  stepsTitle: string
  reviewTitle: string
  adaptTitle: string
  backLabel: string
  downloadLabel: string
}

export interface ScenarioCopy {
  title: string
  summary: string
  when: string
  inputs: string[]
  outputs: string[]
  steps: string[]
  review: string[]
  adapt: string[]
  imageAlt: string
}

export interface ScenarioDoc {
  slug: ScenarioSlug
  cover: string
  image: string
  revision: ScenarioRevision
  copy: Record<ScenarioDocLocale, ScenarioCopy>
}

export const SCENARIO_GLOSSARY = [
  { term: 'Kition', rule: 'Keep the product name Kition unchanged in every language.' },
  { term: '.ktable', rule: 'Keep the lowercase file extension `.ktable` unchanged.' },
  { term: 'Agent', rule: 'Keep Agent capitalized when it names the Kition product surface.' },
  { term: 'Key Message', rule: 'Keep this exact English label when it refers to the scenario table field.' },
  { term: 'Face Photo', rule: 'Keep this exact English label when it refers to the scenario table field.' },
  { term: 'Quick Start', rule: 'Keep this exact English label when it refers to the scenario table view.' },
  { term: 'Designs', rule: 'Keep this exact English label when it refers to the product-asset table field.' },
] as const

export const SCENARIO_INDEX_REVISION: ScenarioRevision = {
  sourceRevision: 'scenario-index-r3',
  sourceVerifiedAt: '2026-11-06',
  translations: {
    'zh-CN': { translationRevision: 'zh-CN-r3', sourceRevision: 'scenario-index-r3', reviewedAt: '2026-11-06' },
    'ru-RU': { translationRevision: 'ru-RU-r3', sourceRevision: 'scenario-index-r3', reviewedAt: '2026-11-06' },
    'ja-JP': { translationRevision: 'ja-JP-r3', sourceRevision: 'scenario-index-r3', reviewedAt: '2026-11-06' },
    'vi-VN': { translationRevision: 'vi-VN-r3', sourceRevision: 'scenario-index-r3', reviewedAt: '2026-11-06' },
    'fr-FR': { translationRevision: 'fr-FR-r3', sourceRevision: 'scenario-index-r3', reviewedAt: '2026-11-06' },
    'de-DE': { translationRevision: 'de-DE-r3', sourceRevision: 'scenario-index-r3', reviewedAt: '2026-11-06' },
    'es-ES': { translationRevision: 'es-ES-r3', sourceRevision: 'scenario-index-r3', reviewedAt: '2026-11-06' },
  },
}

const SCENARIO_REVISIONS: Record<ScenarioSlug, ScenarioRevision> = {
  'campaign-assets': {
    sourceRevision: 'campaign-assets-r1',
    sourceVerifiedAt: '2026-08-29',
    translations: {
      'zh-CN': { translationRevision: 'zh-CN-r1', sourceRevision: 'campaign-assets-r1', reviewedAt: '2026-08-29' },
      'ru-RU': { translationRevision: 'ru-RU-r1', sourceRevision: 'campaign-assets-r1', reviewedAt: '2026-08-29' },
      'ja-JP': { translationRevision: 'ja-JP-r1', sourceRevision: 'campaign-assets-r1', reviewedAt: '2026-08-29' },
      'vi-VN': { translationRevision: 'vi-VN-r1', sourceRevision: 'campaign-assets-r1', reviewedAt: '2026-08-29' },
      'fr-FR': { translationRevision: 'fr-FR-r1', sourceRevision: 'campaign-assets-r1', reviewedAt: '2026-08-29' },
      'de-DE': { translationRevision: 'de-DE-r1', sourceRevision: 'campaign-assets-r1', reviewedAt: '2026-08-29' },
      'es-ES': { translationRevision: 'es-ES-r1', sourceRevision: 'campaign-assets-r1', reviewedAt: '2026-08-29' },
    },
  },
  'receipt-ocr': {
    sourceRevision: 'receipt-ocr-r2',
    sourceVerifiedAt: '2026-11-06',
    translations: {
      'zh-CN': { translationRevision: 'zh-CN-r2', sourceRevision: 'receipt-ocr-r2', reviewedAt: '2026-11-06' },
      'ru-RU': { translationRevision: 'ru-RU-r2', sourceRevision: 'receipt-ocr-r2', reviewedAt: '2026-11-06' },
      'ja-JP': { translationRevision: 'ja-JP-r2', sourceRevision: 'receipt-ocr-r2', reviewedAt: '2026-11-06' },
      'vi-VN': { translationRevision: 'vi-VN-r2', sourceRevision: 'receipt-ocr-r2', reviewedAt: '2026-11-06' },
      'fr-FR': { translationRevision: 'fr-FR-r2', sourceRevision: 'receipt-ocr-r2', reviewedAt: '2026-11-06' },
      'de-DE': { translationRevision: 'de-DE-r2', sourceRevision: 'receipt-ocr-r2', reviewedAt: '2026-11-06' },
      'es-ES': { translationRevision: 'es-ES-r2', sourceRevision: 'receipt-ocr-r2', reviewedAt: '2026-11-06' },
    },
  },
  'product-asset-pipeline': {
    sourceRevision: 'product-asset-pipeline-r1',
    sourceVerifiedAt: '2026-08-29',
    translations: {
      'zh-CN': { translationRevision: 'zh-CN-r1', sourceRevision: 'product-asset-pipeline-r1', reviewedAt: '2026-08-29' },
      'ru-RU': { translationRevision: 'ru-RU-r1', sourceRevision: 'product-asset-pipeline-r1', reviewedAt: '2026-08-29' },
      'ja-JP': { translationRevision: 'ja-JP-r1', sourceRevision: 'product-asset-pipeline-r1', reviewedAt: '2026-08-29' },
      'vi-VN': { translationRevision: 'vi-VN-r1', sourceRevision: 'product-asset-pipeline-r1', reviewedAt: '2026-08-29' },
      'fr-FR': { translationRevision: 'fr-FR-r1', sourceRevision: 'product-asset-pipeline-r1', reviewedAt: '2026-08-29' },
      'de-DE': { translationRevision: 'de-DE-r1', sourceRevision: 'product-asset-pipeline-r1', reviewedAt: '2026-08-29' },
      'es-ES': { translationRevision: 'es-ES-r1', sourceRevision: 'product-asset-pipeline-r1', reviewedAt: '2026-08-29' },
    },
  },
}

export const SCENARIO_SITE_COPY: Record<ScenarioDocLocale, ScenarioSiteCopy> = {
  en: {
    nativeName: 'English', htmlLang: 'en', ogLocale: 'en_US', docsLabel: 'Docs', scenariosLabel: 'Scenarios', languageLabel: 'Language',
    indexTitle: 'Real-world Kition scenarios',
    indexDescription: 'Follow complete Kition workflows for campaign assets, receipt OCR, and product design pipelines.',
    indexIntro: 'Each guide starts with a real work goal, then explains the inputs, generated outputs, review points, and ways to adapt the workflow. The underlying examples are ordinary .ktable files, so every field and result stays editable.',
    readLabel: 'Read scenario', whenTitle: 'When to use this scenario', inputsTitle: 'What you provide', outputsTitle: 'What Kition produces', stepsTitle: 'How the workflow runs', reviewTitle: 'What to review', adaptTitle: 'Ways to adapt it', backLabel: 'Back to scenarios', downloadLabel: 'Download Kition',
  },
  'zh-CN': {
    nativeName: '简体中文', htmlLang: 'zh-CN', ogLocale: 'zh_CN', docsLabel: '文档', scenariosLabel: '场景', languageLabel: '语言',
    indexTitle: 'Kition 真实工作场景', indexDescription: '学习如何用 Kition 完成活动素材生成、票据 OCR 和产品设计素材流水线。',
    indexIntro: '每篇指南都从真实工作目标出发，说明需要准备的输入、Kition 生成的结果、必须审核的环节，以及如何改造成自己的流程。底层示例都是普通 .ktable 文件，字段和结果始终可见、可编辑。',
    readLabel: '阅读场景', whenTitle: '适用场景', inputsTitle: '需要准备什么', outputsTitle: 'Kition 会产出什么', stepsTitle: '流程如何运行', reviewTitle: '需要审核什么', adaptTitle: '如何改造成自己的流程', backLabel: '返回场景列表', downloadLabel: '下载 Kition',
  },
  'ru-RU': {
    nativeName: 'Русский', htmlLang: 'ru-RU', ogLocale: 'ru_RU', docsLabel: 'Документация', scenariosLabel: 'Сценарии', languageLabel: 'Язык',
    indexTitle: 'Практические сценарии Kition', indexDescription: 'Полные процессы Kition для материалов кампании, OCR чеков и продуктового дизайна.',
    indexIntro: 'Каждое руководство начинается с рабочей цели и описывает входные данные, результаты, точки проверки и способы адаптации. Примеры остаются обычными файлами .ktable, поэтому поля и результаты можно изменять.',
    readLabel: 'Открыть сценарий', whenTitle: 'Когда использовать', inputsTitle: 'Что подготовить', outputsTitle: 'Что создаёт Kition', stepsTitle: 'Как проходит процесс', reviewTitle: 'Что проверить', adaptTitle: 'Как адаптировать', backLabel: 'Назад к сценариям', downloadLabel: 'Скачать Kition',
  },
  'ja-JP': {
    nativeName: '日本語', htmlLang: 'ja-JP', ogLocale: 'ja_JP', docsLabel: 'ドキュメント', scenariosLabel: 'シナリオ', languageLabel: '言語',
    indexTitle: 'Kition の実践シナリオ', indexDescription: 'キャンペーン素材、レシート OCR、商品デザインの一連の作業を Kition で進める方法を紹介します。',
    indexIntro: '各ガイドは実際の作業目的から始まり、入力、生成物、確認ポイント、応用方法を説明します。基盤は通常の .ktable ファイルなので、フィールドと結果はいつでも編集できます。',
    readLabel: 'シナリオを読む', whenTitle: 'このシナリオを使う場面', inputsTitle: '用意するもの', outputsTitle: 'Kition が生成するもの', stepsTitle: 'ワークフローの流れ', reviewTitle: '確認するポイント', adaptTitle: '応用方法', backLabel: 'シナリオ一覧へ戻る', downloadLabel: 'Kition をダウンロード',
  },
  'vi-VN': {
    nativeName: 'Tiếng Việt', htmlLang: 'vi-VN', ogLocale: 'vi_VN', docsLabel: 'Tài liệu', scenariosLabel: 'Kịch bản', languageLabel: 'Ngôn ngữ',
    indexTitle: 'Kịch bản Kition trong công việc thực tế', indexDescription: 'Quy trình hoàn chỉnh cho nội dung chiến dịch, OCR hóa đơn và chuỗi thiết kế sản phẩm.',
    indexIntro: 'Mỗi hướng dẫn bắt đầu từ mục tiêu thật, sau đó trình bày đầu vào, kết quả, điểm cần kiểm duyệt và cách tùy chỉnh. Các ví dụ là tệp .ktable thông thường nên mọi trường và kết quả đều có thể sửa.',
    readLabel: 'Đọc kịch bản', whenTitle: 'Khi nào nên dùng', inputsTitle: 'Bạn cần cung cấp gì', outputsTitle: 'Kition tạo ra gì', stepsTitle: 'Quy trình hoạt động', reviewTitle: 'Cần kiểm tra gì', adaptTitle: 'Cách tùy chỉnh', backLabel: 'Quay lại danh sách', downloadLabel: 'Tải Kition',
  },
  'fr-FR': {
    nativeName: 'Français', htmlLang: 'fr-FR', ogLocale: 'fr_FR', docsLabel: 'Documentation', scenariosLabel: 'Scénarios', languageLabel: 'Langue',
    indexTitle: 'Scénarios Kition en conditions réelles', indexDescription: 'Des workflows complets pour les ressources de campagne, l’OCR de reçus et le design produit.',
    indexIntro: 'Chaque guide part d’un objectif concret et décrit les entrées, les résultats, les contrôles et les adaptations possibles. Les exemples restent de simples fichiers .ktable entièrement modifiables.',
    readLabel: 'Lire le scénario', whenTitle: 'Quand utiliser ce scénario', inputsTitle: 'Ce que vous fournissez', outputsTitle: 'Ce que Kition produit', stepsTitle: 'Déroulement du workflow', reviewTitle: 'Points à vérifier', adaptTitle: 'Comment l’adapter', backLabel: 'Retour aux scénarios', downloadLabel: 'Télécharger Kition',
  },
  'de-DE': {
    nativeName: 'Deutsch', htmlLang: 'de-DE', ogLocale: 'de_DE', docsLabel: 'Dokumentation', scenariosLabel: 'Szenarien', languageLabel: 'Sprache',
    indexTitle: 'Kition-Szenarien aus der Praxis', indexDescription: 'Vollständige Abläufe für Kampagnenmaterial, Beleg-OCR und Produktdesign.',
    indexIntro: 'Jede Anleitung beginnt mit einem echten Arbeitsziel und beschreibt Eingaben, Ergebnisse, Prüfpunkte und Anpassungen. Die Beispiele sind gewöhnliche .ktable-Dateien; alle Felder und Resultate bleiben bearbeitbar.',
    readLabel: 'Szenario lesen', whenTitle: 'Wann dieses Szenario passt', inputsTitle: 'Was Sie bereitstellen', outputsTitle: 'Was Kition erzeugt', stepsTitle: 'So läuft der Workflow', reviewTitle: 'Was geprüft werden sollte', adaptTitle: 'Mögliche Anpassungen', backLabel: 'Zurück zu den Szenarien', downloadLabel: 'Kition herunterladen',
  },
  'es-ES': {
    nativeName: 'Español', htmlLang: 'es-ES', ogLocale: 'es_ES', docsLabel: 'Documentación', scenariosLabel: 'Escenarios', languageLabel: 'Idioma',
    indexTitle: 'Escenarios reales con Kition', indexDescription: 'Flujos completos para recursos de campaña, OCR de recibos y diseño de productos.',
    indexIntro: 'Cada guía parte de un objetivo de trabajo real y explica las entradas, los resultados, los puntos de revisión y las formas de adaptarlo. Los ejemplos son archivos .ktable normales y todo permanece editable.',
    readLabel: 'Leer escenario', whenTitle: 'Cuándo usar este escenario', inputsTitle: 'Qué debes aportar', outputsTitle: 'Qué produce Kition', stepsTitle: 'Cómo funciona el flujo', reviewTitle: 'Qué debes revisar', adaptTitle: 'Cómo adaptarlo', backLabel: 'Volver a escenarios', downloadLabel: 'Descargar Kition',
  },
}

export const SCENARIO_DOCS: ScenarioDoc[] = [
  {
    slug: 'campaign-assets',
    cover: '/media/scenarios/covers/campaign-assets.webp',
    image: '/media/scenarios/thumbnail-generator.webp',
    revision: SCENARIO_REVISIONS['campaign-assets'],
    copy: {
      en: {
        title: 'Generate campaign assets in batches',
        summary: 'Turn one story brief and portrait into platform-ready YouTube thumbnails and TikTok covers while keeping identity and review state visible.',
        when: 'Use this when a recurring content pipeline needs several visual variants per idea, but the creator’s identity, headline, layout, and approval status still need human control.',
        inputs: ['One specific Key Message for each video idea.', 'One clear Face Photo used as the only identity reference.', 'Content Type and Core Emotion selections.', 'Optional Thumbnail Layout and Hook Strength controls.'],
        outputs: ['A concise title for the 16:9 YouTube thumbnail.', 'A shorter title for the 9:16 TikTok cover.', 'Two high-quality 16:9 variants and two 9:16 variants for each row.', 'A table row that keeps the brief, titles, settings, and images together.'],
        steps: ['Create one row per video idea and write the concrete story in Key Message.', 'Attach the portrait, then choose the content category and intended emotion.', 'AI text fields generate separate landscape and vertical titles; image fields use those titles and the portrait to create four variants.', 'Compare the variants in Quick Start or expose the advanced layout fields, then keep, regenerate, or revise the row.'],
        review: ['Confirm the same recognizable person is preserved across every image.', 'Check that the exact title appears once and remains readable at mobile size.', 'Verify the vertical image avoids TikTok interface zones and the composition contains no extra logos or watermarks.'],
        adapt: ['Add brand palette, campaign, owner, approval status, and publish-date fields.', 'Replace the platform formats with the aspect ratios used by your own channels.', 'Set Status to Approved and filter on it to collect the chosen files for publishing.'],
        imageAlt: 'Kition table generating linked 16:9 and 9:16 video thumbnail variants from messages, portraits, content types, and emotions',
      },
      'zh-CN': {
        title: '批量生成活动素材', summary: '把一条故事信息和人物照片转换为 YouTube 缩略图与 TikTok 封面，同时保留身份一致性和人工审核。',
        when: '适合需要为每个内容创意批量生成多个视觉版本，但仍要人工控制人物身份、标题、版式与审核状态的内容团队。',
        inputs: ['每个视频创意对应一条明确的核心信息（Key Message）。', '一张清晰人物照片，作为唯一身份参考。', '内容类型和目标情绪。', '可选的缩略图版式与吸引力强度。'],
        outputs: ['适合 16:9 YouTube 缩略图的简短标题。', '适合 9:16 TikTok 封面的更短标题。', '每行生成两个 16:9 和两个 9:16 高质量版本。', '把简报、标题、设置与图片保存在同一条记录中。'],
        steps: ['为每个视频创意创建一行，并在 Key Message 中写清具体故事。', '上传人物照片，选择内容类别和希望传达的情绪。', 'AI 文本字段分别生成横版和竖版标题，图片字段结合标题与人物照片生成四个版本。', '在 Quick Start 中比较结果，或打开高级字段调整版式，再保留、重新生成或修改记录。'],
        review: ['确认所有图片都保留同一个可识别的人物。', '确认准确标题只出现一次，并在手机尺寸下清晰可读。', '确认竖版图片避开 TikTok 控件区域，画面中没有额外 Logo 或水印。'],
        adapt: ['增加品牌色、活动名称、负责人、审核状态和发布日期字段。', '把 16:9 与 9:16 替换为自己渠道使用的比例。', '把状态设为“已通过”，再按它筛选，收集要发布的文件。'],
        imageAlt: 'Kition 表格根据核心信息、人物照片、内容类型和情绪批量生成关联的 16:9 与 9:16 视频缩略图',
      },
      'ru-RU': {
        title: 'Пакетная генерация материалов кампании', summary: 'Превращайте описание и портрет в миниатюры YouTube и обложки TikTok, сохраняя контроль над личностью и проверкой.',
        when: 'Подходит контент-командам, которым нужны несколько визуальных вариантов для каждой идеи, но важно вручную контролировать личность, заголовок, композицию и статус согласования.',
        inputs: ['Конкретное ключевое сообщение для каждого видео.', 'Чёткий портрет как единственный эталон личности.', 'Категория контента и нужная эмоция.', 'При необходимости — схема композиции и сила визуального акцента.'],
        outputs: ['Короткий заголовок для формата YouTube 16:9.', 'Более компактный заголовок для TikTok 9:16.', 'По два варианта 16:9 и 9:16 для каждой строки.', 'Одна запись с брифом, настройками, заголовками и изображениями.'],
        steps: ['Создайте строку для каждой идеи и опишите конкретную историю.', 'Добавьте портрет, выберите категорию и эмоцию.', 'Поля AI создадут два заголовка и четыре изображения на основе портрета.', 'Сравните варианты, измените расширенные настройки и сохраните либо перегенерируйте результат.'],
        review: ['Проверьте, что на всех изображениях сохранён один и тот же человек.', 'Убедитесь, что заголовок показан один раз и читается на мобильном экране.', 'Проверьте безопасные зоны вертикального формата и отсутствие логотипов и водяных знаков.'],
        adapt: ['Добавьте фирменные цвета, кампанию, владельца, согласование и дату публикации.', 'Замените размеры на форматы ваших каналов.', 'Установите статус «Одобрено» и отфильтруйте по нему, чтобы собрать файлы для публикации.'],
        imageAlt: 'Таблица Kition создаёт связанные варианты миниатюр 16:9 и 9:16 из сообщений, портретов, категорий и эмоций',
      },
      'ja-JP': {
        title: 'キャンペーン素材を一括生成', summary: '一つのストーリーと人物写真から YouTube サムネイルと TikTok カバーを生成し、本人らしさと確認状態を保ちます。',
        when: 'アイデアごとに複数のビジュアル案が必要で、人物、タイトル、レイアウト、承認状態は人が管理したいコンテンツ制作に向いています。',
        inputs: ['動画ごとの具体的な Key Message。', '本人確認の基準となる鮮明な顔写真。', 'Content Type と Core Emotion。', '必要に応じてレイアウトと Hook Strength。'],
        outputs: ['16:9 YouTube 用の短いタイトル。', '9:16 TikTok 用のさらに短いタイトル。', '各行につき 16:9 と 9:16 をそれぞれ 2 案。', 'ブリーフ、設定、タイトル、画像をまとめた一つのレコード。'],
        steps: ['動画アイデアごとに行を作り、具体的なストーリーを入力します。', '顔写真を追加し、カテゴリと感情を選びます。', 'AI テキストフィールドが横・縦のタイトルを作り、画像フィールドが 4 案を生成します。', '結果を比較し、詳細設定を調整して、採用・再生成・修正します。'],
        review: ['すべての画像で同じ人物として認識できることを確認します。', 'タイトルが一度だけ表示され、スマートフォンでも読めることを確認します。', '縦画像が TikTok の UI 領域を避け、ロゴや透かしがないことを確認します。'],
        adapt: ['ブランドカラー、キャンペーン、担当者、承認、公開日を追加します。', '自社チャネルの比率に置き換えます。', 'ステータスを「承認済み」にし、それで絞り込んで公開するファイルを集めます。'],
        imageAlt: 'Kition テーブルがメッセージ、人物写真、カテゴリ、感情から 16:9 と 9:16 のサムネイル案を生成している画面',
      },
      'vi-VN': {
        title: 'Tạo hàng loạt nội dung chiến dịch', summary: 'Biến một câu chuyện và ảnh chân dung thành hình thu nhỏ YouTube cùng ảnh bìa TikTok, đồng thời giữ quyền kiểm duyệt.',
        when: 'Phù hợp với nhóm nội dung cần nhiều phương án hình ảnh cho mỗi ý tưởng nhưng vẫn phải kiểm soát danh tính, tiêu đề, bố cục và trạng thái duyệt.',
        inputs: ['Thông điệp chính cụ thể cho từng video.', 'Một ảnh chân dung rõ nét làm tham chiếu danh tính duy nhất.', 'Loại nội dung và cảm xúc chính.', 'Tùy chọn bố cục và mức độ thu hút.'],
        outputs: ['Tiêu đề ngắn cho hình 16:9 YouTube.', 'Tiêu đề gọn hơn cho ảnh bìa 9:16 TikTok.', 'Hai phương án 16:9 và hai phương án 9:16 cho mỗi hàng.', 'Một bản ghi giữ chung đề bài, cài đặt, tiêu đề và hình ảnh.'],
        steps: ['Tạo một hàng cho mỗi ý tưởng và viết rõ câu chuyện.', 'Thêm ảnh chân dung, chọn danh mục và cảm xúc.', 'Trường AI tạo tiêu đề ngang, dọc và bốn phương án hình ảnh.', 'So sánh kết quả, chỉnh cài đặt nâng cao rồi giữ lại, tạo lại hoặc sửa bản ghi.'],
        review: ['Đảm bảo cùng một người được giữ nhất quán trong mọi ảnh.', 'Kiểm tra tiêu đề chỉ xuất hiện một lần và dễ đọc trên điện thoại.', 'Kiểm tra vùng an toàn TikTok và không có logo hay watermark thừa.'],
        adapt: ['Thêm màu thương hiệu, chiến dịch, người phụ trách, trạng thái duyệt và ngày đăng.', 'Đổi tỷ lệ ảnh theo kênh của bạn.', 'Đặt trạng thái Đã duyệt và lọc theo nó để gom các tệp cần đăng.'],
        imageAlt: 'Bảng Kition tạo các phương án hình thu nhỏ 16:9 và 9:16 từ thông điệp, chân dung, loại nội dung và cảm xúc',
      },
      'fr-FR': {
        title: 'Générer des ressources de campagne par lots', summary: 'Transformez un message et un portrait en miniatures YouTube et couvertures TikTok tout en gardant le contrôle éditorial.',
        when: 'Pour les équipes qui ont besoin de plusieurs variantes par idée tout en contrôlant l’identité, le titre, la composition et la validation.',
        inputs: ['Un message précis pour chaque vidéo.', 'Un portrait net comme seule référence d’identité.', 'Le type de contenu et l’émotion principale.', 'Éventuellement la disposition et l’intensité de l’accroche.'],
        outputs: ['Un titre court pour la miniature YouTube 16:9.', 'Un titre plus compact pour la couverture TikTok 9:16.', 'Deux variantes 16:9 et deux variantes 9:16 par ligne.', 'Un enregistrement regroupant brief, réglages, titres et images.'],
        steps: ['Créez une ligne par idée et décrivez l’histoire concrète.', 'Ajoutez le portrait, la catégorie et l’émotion.', 'Les champs IA créent les titres horizontal et vertical puis quatre images.', 'Comparez, ajustez les paramètres avancés, conservez ou régénérez.'],
        review: ['Vérifiez que la même personne reste reconnaissable.', 'Contrôlez que le titre apparaît une seule fois et reste lisible sur mobile.', 'Vérifiez les zones d’interface TikTok et l’absence de logo ou filigrane.'],
        adapt: ['Ajoutez couleurs de marque, campagne, responsable, validation et date de publication.', 'Remplacez les formats par ceux de vos canaux.', 'Passez le statut à Validé et filtrez dessus pour réunir les fichiers à publier.'],
        imageAlt: 'Tableau Kition générant des variantes 16:9 et 9:16 à partir de messages, portraits, catégories et émotions',
      },
      'de-DE': {
        title: 'Kampagnenmaterial stapelweise erzeugen', summary: 'Aus Botschaft und Porträt entstehen YouTube-Miniaturen und TikTok-Cover, während Identität und Freigabe sichtbar bleiben.',
        when: 'Für Content-Teams, die mehrere Varianten je Idee benötigen, Identität, Titel, Layout und Freigabe aber weiterhin kontrollieren möchten.',
        inputs: ['Eine konkrete Kernbotschaft pro Video.', 'Ein klares Porträt als einzige Identitätsreferenz.', 'Inhaltstyp und gewünschte Emotion.', 'Optional Layout und Stärke des visuellen Akzents.'],
        outputs: ['Kurzer Titel für YouTube 16:9.', 'Kompakter Titel für TikTok 9:16.', 'Je zwei Varianten in 16:9 und 9:16.', 'Ein Datensatz mit Briefing, Einstellungen, Titeln und Bildern.'],
        steps: ['Legen Sie pro Videoidee eine Zeile mit konkreter Geschichte an.', 'Fügen Sie Porträt, Kategorie und Emotion hinzu.', 'KI-Felder erstellen beide Titel und vier Bildvarianten.', 'Vergleichen Sie, passen Sie erweiterte Einstellungen an und übernehmen oder regenerieren Sie.'],
        review: ['Prüfen Sie die konsistente Identität der Person.', 'Stellen Sie sicher, dass der Titel einmal erscheint und mobil lesbar ist.', 'Kontrollieren Sie TikTok-Sicherheitszonen sowie Logos und Wasserzeichen.'],
        adapt: ['Ergänzen Sie Markenfarben, Kampagne, Verantwortliche, Freigabe und Veröffentlichungsdatum.', 'Nutzen Sie die Formate Ihrer eigenen Kanäle.', 'Status auf Freigegeben setzen und danach filtern, um die Dateien für die Veröffentlichung zu sammeln.'],
        imageAlt: 'Kition-Tabelle erzeugt 16:9- und 9:16-Miniaturvarianten aus Botschaften, Porträts, Kategorien und Emotionen',
      },
      'es-ES': {
        title: 'Generar recursos de campaña por lotes', summary: 'Convierte un mensaje y un retrato en miniaturas de YouTube y portadas de TikTok manteniendo visible la revisión.',
        when: 'Para equipos que necesitan varias opciones por idea pero quieren controlar identidad, título, composición y aprobación.',
        inputs: ['Un mensaje principal concreto por vídeo.', 'Un retrato claro como única referencia de identidad.', 'Tipo de contenido y emoción principal.', 'Opcionalmente, diseño y fuerza del gancho visual.'],
        outputs: ['Título breve para la miniatura 16:9.', 'Título más compacto para la portada 9:16.', 'Dos variantes 16:9 y dos 9:16 por fila.', 'Un registro que reúne briefing, ajustes, títulos e imágenes.'],
        steps: ['Crea una fila por idea y describe la historia concreta.', 'Añade el retrato, la categoría y la emoción.', 'Los campos de IA crean los dos títulos y cuatro imágenes.', 'Compara, ajusta las opciones avanzadas y conserva o regenera el resultado.'],
        review: ['Confirma que se mantiene la misma persona reconocible.', 'Comprueba que el título aparece una vez y se lee en móvil.', 'Revisa las zonas de interfaz de TikTok y la ausencia de logotipos o marcas de agua.'],
        adapt: ['Añade colores de marca, campaña, responsable, aprobación y fecha.', 'Cambia las proporciones por las de tus canales.', 'Pon el estado en Aprobado y filtra por él para reunir los archivos que se publican.'],
        imageAlt: 'Tabla de Kition generando variantes 16:9 y 9:16 desde mensajes, retratos, categorías y emociones',
      },
    },
  },
  {
    slug: 'receipt-ocr',
    cover: '/media/scenarios/covers/receipt-ocr.webp',
    image: '/media/scenarios/receipt-ocr.webp',
    revision: SCENARIO_REVISIONS['receipt-ocr'],
    copy: {
      en: {
        title: 'How to set up receipt OCR fields in a table', summary: 'Extract vendor, address, category, structured JSON, and plain OCR text from receipt attachments in the same table row.',
        when: 'Use this for expense archives, reimbursement intake, bookkeeping preparation, or any process where receipt images need searchable, correctable structure.',
        inputs: ['One receipt image per row.', 'A file name or other primary identifier.', 'Optional business fields such as owner, project, cost center, or reimbursement status.'],
        outputs: ['Vendor name and street address.', 'A category such as Food, Fuel, Software, Travel, Office supplies, or Healthcare.', 'Structured JSON containing dates, currency, subtotal, tax, total, payment method, and line items when visible.', 'Plain OCR text preserving receipt line order.'],
        steps: ['Create a row and attach the receipt image.', 'Vision extraction fields automatically read vendor and address while classification assigns a category.', 'A structured extraction field builds machine-readable JSON and a second field preserves the full plain-text transcription.', 'Filter, correct, export, or ask the Agent to summarize the resulting records.'],
        review: ['Compare totals, currency, tax, and line items against the original image.', 'Correct low-quality or ambiguous text before downstream accounting use.', 'Check that the assigned category and vendor capitalization match your reporting rules.'],
        adapt: ['Add reimbursement status, employee, project, tax treatment, and cost-center fields.', 'Filter or sort the table to find high-value or duplicate receipts.', 'Export the reviewed table as CSV or Markdown for another bookkeeping process.'],
        imageAlt: 'Kition receipt OCR table extracting vendor, address, category, structured JSON, and plain text from attached receipt images',
      },
      'zh-CN': {
        title: '将票据图片转换为可搜索记录', summary: '在同一行中从票据附件提取商户、地址、类别、结构化 JSON 和完整 OCR 文本。',
        when: '适合费用归档、报销收集、记账准备，以及任何需要把票据图片转换为可搜索、可纠正结构的流程。',
        inputs: ['每行上传一张票据图片。', '文件名或其他主标识。', '可选的负责人、项目、成本中心或报销状态等业务字段。'],
        outputs: ['商户名称与街道地址。', '餐饮、燃油、软件、差旅、办公用品或医疗等类别。', '在图片可识别时提取日期、币种、小计、税额、总额、支付方式与明细行的结构化 JSON。', '按票据阅读顺序保留的完整 OCR 文本。'],
        steps: ['创建记录并上传票据图片。', '视觉字段自动提取商户和地址，分类字段分配费用类别。', '结构化字段生成可机器处理的 JSON，另一个字段保留完整纯文本。', '筛选、纠正、导出记录，或让智能体对结果进行汇总。'],
        review: ['对照原图检查总额、币种、税额和商品明细。', '在进入财务流程前纠正低质量或歧义文本。', '确认类别和商户名称格式符合自己的报表规则。'],
        adapt: ['增加报销状态、员工、项目、税务处理和成本中心。', '用筛选或排序找出金额高或重复的票据。', '把审核后的表格导出为 CSV 或 Markdown，交给后续记账流程。'],
        imageAlt: 'Kition 票据 OCR 表格从附件图片提取商户、地址、类别、结构化 JSON 和纯文本',
      },
      'ru-RU': {
        title: 'Преобразование чеков в доступные для поиска записи', summary: 'Извлекайте продавца, адрес, категорию, JSON и полный OCR-текст из вложения в той же строке.',
        when: 'Для архивов расходов, обработки возмещений, подготовки бухгалтерии и любых процессов, где изображения чеков должны стать структурированными и исправляемыми.',
        inputs: ['Одно изображение чека на строку.', 'Имя файла или другой основной идентификатор.', 'При необходимости владелец, проект, центр затрат и статус возмещения.'],
        outputs: ['Название продавца и адрес.', 'Категория расходов.', 'JSON с датой, валютой, суммами, налогом, способом оплаты и позициями, если они видны.', 'Полный OCR-текст в исходном порядке строк.'],
        steps: ['Создайте строку и прикрепите изображение.', 'Поля зрения извлекут продавца и адрес, а классификация назначит категорию.', 'Одно поле создаст JSON, другое сохранит полный текст.', 'Фильтруйте, исправляйте, экспортируйте или передайте записи агенту для сводки.'],
        review: ['Сверьте итог, валюту, налог и позиции с изображением.', 'Исправьте неоднозначный текст до передачи в бухгалтерию.', 'Проверьте категорию и написание продавца.'],
        adapt: ['Добавьте сотрудника, проект, центр затрат, налоги и статус возмещения.', 'Найдите крупные или повторяющиеся чеки фильтром или сортировкой.', 'Экспортируйте проверенную таблицу в CSV или Markdown.'],
        imageAlt: 'Таблица OCR чеков Kition извлекает продавца, адрес, категорию, JSON и текст из изображений',
      },
      'ja-JP': {
        title: 'レシート画像を検索可能なレコードへ変換', summary: '添付画像から店舗、住所、カテゴリ、構造化 JSON、OCR 全文を同じ行へ抽出します。',
        when: '経費アーカイブ、精算受付、会計準備など、レシート画像を検索・修正可能な構造へ変える作業に向いています。',
        inputs: ['一行につき一枚のレシート画像。', 'ファイル名などの主識別子。', '必要に応じて担当者、プロジェクト、コストセンター、精算状態。'],
        outputs: ['店舗名と住所。', '飲食、燃料、ソフトウェア、出張などのカテゴリ。', '日付、通貨、小計、税、合計、支払方法、明細を含む JSON。', '行順を保った OCR 全文。'],
        steps: ['行を作成してレシートを添付します。', '画像抽出フィールドが店舗と住所を読み、分類フィールドがカテゴリを付けます。', '構造化フィールドが JSON を作り、別フィールドが全文を保存します。', '検索、修正、書き出し、またはエージェントによる集計を行います。'],
        review: ['合計、通貨、税、明細を原画像と照合します。', '会計処理前に不鮮明な文字を修正します。', 'カテゴリと店舗名の表記を確認します。'],
        adapt: ['精算状態、社員、案件、税区分、コストセンターを追加します。', 'フィルターや並べ替えで高額な領収書や重複した領収書を見つけます。', '確認済みのテーブルを CSV または Markdown へ書き出します。'],
        imageAlt: 'Kition のレシート OCR テーブルが添付画像から店舗、住所、カテゴリ、JSON、全文を抽出している画面',
      },
      'vi-VN': {
        title: 'Chuyển ảnh hóa đơn thành bản ghi có thể tìm kiếm', summary: 'Trích xuất nhà cung cấp, địa chỉ, danh mục, JSON và toàn bộ văn bản OCR ngay trong cùng một hàng.',
        when: 'Dùng cho lưu trữ chi phí, tiếp nhận hoàn ứng, chuẩn bị sổ sách hoặc quy trình cần biến ảnh hóa đơn thành dữ liệu có cấu trúc và có thể sửa.',
        inputs: ['Một ảnh hóa đơn cho mỗi hàng.', 'Tên tệp hoặc mã định danh chính.', 'Tùy chọn người phụ trách, dự án, trung tâm chi phí và trạng thái hoàn ứng.'],
        outputs: ['Tên nhà cung cấp và địa chỉ.', 'Danh mục như ăn uống, nhiên liệu, phần mềm hoặc đi lại.', 'JSON gồm ngày, tiền tệ, tạm tính, thuế, tổng, phương thức thanh toán và dòng hàng nếu nhìn thấy.', 'Văn bản OCR đầy đủ theo đúng thứ tự đọc.'],
        steps: ['Tạo hàng và đính kèm ảnh hóa đơn.', 'Trường thị giác đọc nhà cung cấp, địa chỉ và phân loại danh mục.', 'Một trường tạo JSON, trường khác lưu toàn bộ văn bản.', 'Lọc, sửa, xuất hoặc nhờ tác nhân tổng hợp các bản ghi.'],
        review: ['Đối chiếu tổng tiền, tiền tệ, thuế và dòng hàng với ảnh gốc.', 'Sửa văn bản mơ hồ trước khi dùng cho kế toán.', 'Kiểm tra danh mục và cách viết tên nhà cung cấp.'],
        adapt: ['Thêm nhân viên, dự án, trung tâm chi phí, thuế và trạng thái hoàn ứng.', 'Lọc hoặc sắp xếp bảng để tìm hóa đơn giá trị cao hoặc trùng lặp.', 'Xuất bảng đã kiểm tra sang CSV hoặc Markdown.'],
        imageAlt: 'Bảng OCR hóa đơn Kition trích xuất nhà cung cấp, địa chỉ, danh mục, JSON và văn bản từ ảnh đính kèm',
      },
      'fr-FR': {
        title: 'Transformer des reçus en enregistrements recherchables', summary: 'Extrayez commerçant, adresse, catégorie, JSON structuré et texte OCR complet dans la même ligne.',
        when: 'Pour les archives de dépenses, les remboursements, la préparation comptable ou tout traitement nécessitant une structure consultable et corrigeable.',
        inputs: ['Une image de reçu par ligne.', 'Un nom de fichier ou identifiant principal.', 'Éventuellement responsable, projet, centre de coût et statut de remboursement.'],
        outputs: ['Nom et adresse du commerçant.', 'Catégorie de dépense.', 'JSON avec date, devise, sous-total, taxe, total, paiement et lignes visibles.', 'Texte OCR complet dans l’ordre de lecture.'],
        steps: ['Créez une ligne et joignez le reçu.', 'Les champs visuels extraient le commerçant et l’adresse puis classent la dépense.', 'Un champ produit le JSON, un autre conserve le texte intégral.', 'Filtrez, corrigez, exportez ou demandez une synthèse à l’agent.'],
        review: ['Comparez total, devise, taxe et lignes avec l’image.', 'Corrigez les textes ambigus avant l’usage comptable.', 'Vérifiez la catégorie et la graphie du commerçant.'],
        adapt: ['Ajoutez salarié, projet, centre de coût, fiscalité et remboursement.', 'Filtrez ou triez le tableau pour repérer les reçus élevés ou en double.', 'Exportez le tableau vérifié en CSV ou Markdown.'],
        imageAlt: 'Tableau OCR Kition extrayant commerçant, adresse, catégorie, JSON et texte depuis des reçus',
      },
      'de-DE': {
        title: 'Belegbilder in durchsuchbare Datensätze umwandeln', summary: 'Extrahieren Sie Händler, Adresse, Kategorie, strukturiertes JSON und OCR-Text in derselben Zeile.',
        when: 'Für Ausgabenarchive, Erstattungen, Buchhaltungsvorbereitung und Prozesse, die Belegbilder in korrigierbare Struktur umwandeln.',
        inputs: ['Ein Belegbild pro Zeile.', 'Dateiname oder primäre Kennung.', 'Optional Verantwortliche, Projekt, Kostenstelle und Erstattungsstatus.'],
        outputs: ['Händlername und Adresse.', 'Ausgabenkategorie.', 'JSON mit Datum, Währung, Zwischensumme, Steuer, Gesamtbetrag, Zahlung und Positionen.', 'Vollständiger OCR-Text in Lesereihenfolge.'],
        steps: ['Zeile anlegen und Beleg anhängen.', 'Bildfelder lesen Händler und Adresse; die Klassifizierung setzt die Kategorie.', 'Ein Feld erzeugt JSON, ein weiteres speichert den Volltext.', 'Filtern, korrigieren, exportieren oder vom Agenten zusammenfassen lassen.'],
        review: ['Betrag, Währung, Steuer und Positionen mit dem Bild vergleichen.', 'Unsicheren Text vor der Buchhaltung korrigieren.', 'Kategorie und Schreibweise des Händlers prüfen.'],
        adapt: ['Mitarbeitende, Projekt, Kostenstelle, Steuer und Erstattung ergänzen.', 'Hohe oder doppelte Belege mit Filter oder Sortierung finden.', 'Die geprüfte Tabelle als CSV oder Markdown exportieren.'],
        imageAlt: 'Kition-Beleg-OCR-Tabelle extrahiert Händler, Adresse, Kategorie, JSON und Text aus Bildern',
      },
      'es-ES': {
        title: 'Convertir recibos en registros consultables', summary: 'Extrae comercio, dirección, categoría, JSON estructurado y texto OCR completo en la misma fila.',
        when: 'Para archivos de gastos, reembolsos, preparación contable o procesos que deban convertir imágenes en datos corregibles y consultables.',
        inputs: ['Una imagen de recibo por fila.', 'Nombre de archivo u otro identificador principal.', 'Opcionalmente responsable, proyecto, centro de coste y estado del reembolso.'],
        outputs: ['Nombre y dirección del comercio.', 'Categoría del gasto.', 'JSON con fecha, moneda, subtotal, impuestos, total, pago y líneas visibles.', 'Texto OCR completo en orden de lectura.'],
        steps: ['Crea una fila y adjunta el recibo.', 'Los campos visuales extraen comercio y dirección; la clasificación asigna categoría.', 'Un campo genera JSON y otro conserva todo el texto.', 'Filtra, corrige, exporta o pide al agente que resuma los registros.'],
        review: ['Compara total, moneda, impuestos y líneas con la imagen.', 'Corrige texto ambiguo antes de usarlo en contabilidad.', 'Revisa la categoría y la escritura del comercio.'],
        adapt: ['Añade empleado, proyecto, centro de coste, impuestos y reembolso.', 'Filtra u ordena la tabla para encontrar recibos altos o duplicados.', 'Exporta la tabla revisada a CSV o Markdown.'],
        imageAlt: 'Tabla OCR de Kition extrayendo comercio, dirección, categoría, JSON y texto desde imágenes de recibos',
      },
    },
  },
  {
    slug: 'product-asset-pipeline',
    cover: '/media/scenarios/covers/product-assets.webp',
    image: '/media/scenarios/batch-product-designer.webp',
    revision: SCENARIO_REVISIONS['product-asset-pipeline'],
    copy: {
      en: {
        title: 'How to build a product asset pipeline with connected AI fields', summary: 'Generate coherent concept designs, orthographic views, campaign imagery, style boards, and launch copy while keeping every result linked to its source brief.',
        when: 'Use this for early product exploration, campaign concepting, internal design reviews, or any process that needs several related assets from one structured brief.',
        inputs: ['A short Concept name.', 'A concrete Concept description covering geometry, materials, colors, controls, intended setting, and constraints.', 'Optional audience, owner, campaign, or approval fields added for your team.'],
        outputs: ['Two initial 4:3 design candidates.', 'An orthographic presentation based on the chosen design references.', 'A feature image, lifestyle shot, and four-panel style board.', 'LinkedIn copy below 400 characters and short launch copy below 280 characters.'],
        steps: ['Create one row per product concept and write a precise visual brief.', 'The Designs field generates two initial references from the concept description.', 'Downstream image fields use those references to preserve geometry, colors, and materials across orthographic, feature, lifestyle, and style-board assets.', 'Text fields turn the same brief into channel-specific launch copy; review or regenerate individual fields without losing the rest of the record.'],
        review: ['Check product geometry, materials, colors, and controls for consistency across every asset.', 'Reject generated logos, labels, dimensions, or unsupported product claims.', 'Confirm lifestyle imagery shows a believable use case and social copy stays within the intended channel limits.'],
        adapt: ['Add target audience, target price, status, owner, and selected-design fields.', 'Extend the row with packaging, marketplace, presentation, or additional social formats.', 'Group the rows by status in a Kanban view to move approved assets into a launch queue.'],
        imageAlt: 'Kition batch product design table linking concepts to designs, orthographic views, feature images, lifestyle shots, style boards, and launch copy',
      },
      'zh-CN': {
        title: '从一份产品简介扩展出完整素材流程', summary: '基于同一份结构化简介生成一致的概念设计、正交视图、活动图片、风格板与发布文案，并保持来源关系。',
        when: '适合产品早期探索、活动概念设计、内部设计评审，以及需要从一份简介生成多种关联素材的流程。',
        inputs: ['简短的产品概念名称。', '具体描述几何形态、材质、颜色、控件、使用环境和限制条件的产品简介。', '可根据团队增加目标人群、负责人、活动或审核字段。'],
        outputs: ['两个 4:3 初始设计方案。', '基于设计参考生成的正交展示图。', '功能图、生活方式图片和四格风格板。', '400 字符以内的 LinkedIn 文案和 280 字符以内的短发布文案。'],
        steps: ['为每个产品概念创建一行，并写清视觉与功能简报。', 'Designs 字段根据概念描述生成两个初始参考。', '下游图片字段使用这些参考，在正交图、功能图、生活方式图和风格板之间保持几何、颜色与材质一致。', '文本字段把同一简报转换为不同渠道的发布文案；可以单独审核或重新生成某个字段。'],
        review: ['检查所有素材中的产品几何形态、材质、颜色和控件是否一致。', '拒绝自动生成的 Logo、标签、尺寸标注或没有依据的产品声明。', '确认生活方式图片符合真实使用场景，社交文案满足渠道长度限制。'],
        adapt: ['增加目标人群、目标价格、状态、负责人和选定方案字段。', '扩展包装图、电商图、演示文稿或更多社交媒体规格。', '在看板视图里按状态分组，把通过的素材移到待发布一列。'],
        imageAlt: 'Kition 批量产品设计表把产品概念与设计方案、正交图、功能图、生活方式图、风格板和发布文案关联起来',
      },
      'ru-RU': {
        title: 'Полный конвейер материалов из одного описания продукта', summary: 'Создавайте согласованные дизайны, ортографические виды, кампанийные изображения, стилевые доски и тексты, сохраняя связь с брифом.',
        when: 'Для раннего исследования продукта, концепций кампании, внутренних дизайн-ревью и процессов, где из одного брифа нужны связанные материалы.',
        inputs: ['Короткое название концепции.', 'Точное описание геометрии, материалов, цветов, элементов управления, среды и ограничений.', 'При необходимости аудитория, владелец, кампания и согласование.'],
        outputs: ['Два исходных дизайна 4:3.', 'Ортографическая презентация на основе выбранных референсов.', 'Функциональное изображение, lifestyle-сцена и стилевой борд.', 'Тексты для LinkedIn и короткого канала запуска.'],
        steps: ['Создайте строку для каждого концепта и напишите точный визуальный бриф.', 'Поле Designs создаст два исходных референса.', 'Следующие поля сохранят геометрию, цвета и материалы в разных типах изображений.', 'Текстовые поля создадут публикации; отдельные результаты можно проверять и перегенерировать.'],
        review: ['Проверьте согласованность геометрии, материалов, цветов и органов управления.', 'Отклоните логотипы, подписи, размеры и неподтверждённые заявления.', 'Проверьте правдоподобие lifestyle-сцены и ограничения длины текста.'],
        adapt: ['Добавьте аудиторию, цену, статус, владельца и выбранный дизайн.', 'Расширьте процесс упаковкой, маркетплейсами и презентациями.', 'Сгруппируйте строки по статусу в представлении «Канбан», чтобы перенести одобренные материалы в очередь запуска.'],
        imageAlt: 'Таблица пакетного дизайна Kition связывает концепты с дизайнами, видами, кампанийными изображениями и текстами запуска',
      },
      'ja-JP': {
        title: '一つの商品概要から素材パイプラインを展開', summary: '一つの構造化ブリーフから、統一されたデザイン案、正投影図、キャンペーン画像、スタイルボード、発売文を作成します。',
        when: '商品初期検討、キャンペーン案、社内デザインレビューなど、一つのブリーフから関連素材を作る作業に向いています。',
        inputs: ['短いコンセプト名。', '形状、素材、色、操作部、利用場面、制約を含む具体的な説明。', '必要に応じて対象ユーザー、担当者、キャンペーン、承認フィールド。'],
        outputs: ['2 枚の 4:3 初期デザイン案。', '選択したデザインを基にした正投影図。', '機能画像、ライフスタイル画像、4 パネルのスタイルボード。', 'LinkedIn 用と短文チャネル用の発売コピー。'],
        steps: ['商品コンセプトごとに行を作り、正確なビジュアルブリーフを書きます。', 'Designs フィールドが 2 つの初期案を生成します。', '後続フィールドが参照案を使い、形状、色、素材を各画像で揃えます。', 'テキストフィールドがチャネル別コピーを作り、個別に確認・再生成できます。'],
        review: ['すべての素材で形状、素材、色、操作部が一致しているか確認します。', 'ロゴ、ラベル、寸法、根拠のない主張を除外します。', '利用場面の現実性とコピーの文字数を確認します。'],
        adapt: ['対象ユーザー、価格、状態、担当者、採用案を追加します。', 'パッケージ、EC、プレゼン、追加 SNS 形式へ拡張します。', 'カンバンビューでステータスごとにまとめ、承認された素材をローンチ待ちの列に移します。'],
        imageAlt: 'Kition の商品デザインテーブルがコンセプト、デザイン、正投影図、各種画像、スタイルボード、発売コピーを関連付けている画面',
      },
      'vi-VN': {
        title: 'Mở rộng một bản mô tả sản phẩm thành chuỗi nội dung hoàn chỉnh', summary: 'Tạo thiết kế nhất quán, hình chiếu, ảnh chiến dịch, bảng phong cách và nội dung ra mắt từ một bản mô tả có cấu trúc.',
        when: 'Dùng cho khám phá sản phẩm ban đầu, lên ý tưởng chiến dịch, duyệt thiết kế nội bộ hoặc quy trình cần nhiều tài sản liên quan từ một đề bài.',
        inputs: ['Tên ngắn của ý tưởng sản phẩm.', 'Mô tả cụ thể về hình học, vật liệu, màu sắc, điều khiển, bối cảnh và giới hạn.', 'Tùy chọn đối tượng, người phụ trách, chiến dịch và trạng thái duyệt.'],
        outputs: ['Hai phương án thiết kế 4:3 ban đầu.', 'Bộ hình chiếu dựa trên thiết kế tham chiếu.', 'Ảnh tính năng, ảnh phong cách sống và bảng phong cách bốn ô.', 'Nội dung LinkedIn và nội dung ra mắt ngắn.'],
        steps: ['Tạo một hàng cho mỗi ý tưởng và viết đề bài hình ảnh rõ ràng.', 'Trường Designs tạo hai bản tham chiếu ban đầu.', 'Các trường sau dùng tham chiếu để giữ hình học, màu và vật liệu nhất quán.', 'Trường văn bản tạo nội dung theo kênh; có thể duyệt hoặc tạo lại từng trường.'],
        review: ['Kiểm tra hình học, vật liệu, màu và điều khiển nhất quán.', 'Loại bỏ logo, nhãn, kích thước và tuyên bố không có cơ sở.', 'Kiểm tra bối cảnh sử dụng hợp lý và giới hạn độ dài nội dung.'],
        adapt: ['Thêm đối tượng, giá mục tiêu, trạng thái, người phụ trách và thiết kế được chọn.', 'Mở rộng sang bao bì, thương mại điện tử, trình bày và định dạng xã hội.', 'Nhóm các hàng theo trạng thái trong chế độ Kanban để chuyển tài sản đã duyệt vào hàng chờ ra mắt.'],
        imageAlt: 'Bảng thiết kế sản phẩm Kition liên kết ý tưởng với thiết kế, hình chiếu, ảnh chiến dịch, bảng phong cách và nội dung ra mắt',
      },
      'fr-FR': {
        title: 'Déployer une présentation produit en chaîne de ressources complète', summary: 'Produisez designs cohérents, vues orthographiques, images de campagne, planches de style et textes de lancement depuis un même brief.',
        when: 'Pour l’exploration produit, les concepts de campagne, les revues internes ou tout processus nécessitant plusieurs ressources liées à un brief.',
        inputs: ['Un nom de concept court.', 'Une description précise de la géométrie, des matériaux, couleurs, commandes, usages et contraintes.', 'Éventuellement audience, responsable, campagne et validation.'],
        outputs: ['Deux propositions initiales en 4:3.', 'Une présentation orthographique fondée sur les références.', 'Une image de fonctionnalité, une scène d’usage et une planche de style.', 'Un texte LinkedIn et un texte de lancement court.'],
        steps: ['Créez une ligne par concept et rédigez un brief visuel précis.', 'Le champ Designs génère deux références initiales.', 'Les champs suivants utilisent ces références pour conserver géométrie, couleurs et matériaux.', 'Les champs texte créent les publications; chaque résultat peut être vérifié ou régénéré séparément.'],
        review: ['Vérifiez la cohérence de la géométrie, des matériaux, couleurs et commandes.', 'Refusez logos, libellés, dimensions ou affirmations non justifiées.', 'Contrôlez le réalisme de la scène et les limites de longueur des textes.'],
        adapt: ['Ajoutez audience, prix cible, statut, responsable et design retenu.', 'Étendez aux emballages, marketplaces, présentations et formats sociaux.', 'Regroupez les lignes par statut dans une vue Kanban pour placer les ressources validées dans une file de lancement.'],
        imageAlt: 'Tableau Kition reliant concepts, designs, vues orthographiques, images de campagne, planches de style et textes de lancement',
      },
      'de-DE': {
        title: 'Aus einem Produktbriefing eine vollständige Materialkette erstellen', summary: 'Erzeugen Sie konsistente Entwürfe, Ansichten, Kampagnenbilder, Stiltafeln und Einführungstexte aus einem strukturierten Briefing.',
        when: 'Für frühe Produktideen, Kampagnenkonzepte, interne Designprüfungen und Prozesse mit mehreren zusammenhängenden Ergebnissen.',
        inputs: ['Kurzer Konzeptname.', 'Konkrete Beschreibung von Geometrie, Materialien, Farben, Bedienelementen, Einsatz und Einschränkungen.', 'Optional Zielgruppe, Verantwortliche, Kampagne und Freigabe.'],
        outputs: ['Zwei erste 4:3-Entwürfe.', 'Orthografische Darstellung anhand der Referenzen.', 'Feature-Bild, Lifestyle-Szene und vierteilige Stiltafel.', 'LinkedIn-Text und kurzer Einführungstext.'],
        steps: ['Legen Sie pro Konzept eine Zeile mit präzisem Briefing an.', 'Das Feld Designs erzeugt zwei Referenzen.', 'Nachgelagerte Felder bewahren Geometrie, Farben und Materialien über alle Bilder.', 'Textfelder erstellen kanalspezifische Texte; Ergebnisse lassen sich einzeln prüfen und neu erzeugen.'],
        review: ['Konsistenz von Geometrie, Materialien, Farben und Bedienung prüfen.', 'Logos, Beschriftungen, Maße und unbelegte Aussagen ablehnen.', 'Glaubwürdige Nutzungsszene und Textlängen kontrollieren.'],
        adapt: ['Zielgruppe, Preis, Status, Verantwortliche und ausgewählten Entwurf ergänzen.', 'Auf Verpackung, Marktplätze, Präsentationen und soziale Formate erweitern.', 'Zeilen in einer Kanban-Ansicht nach Status gruppieren und freigegebene Ergebnisse in die Launch-Warteschlange verschieben.'],
        imageAlt: 'Kition-Tabelle verbindet Produktkonzepte mit Entwürfen, Ansichten, Kampagnenbildern, Stiltafeln und Einführungstexten',
      },
      'es-ES': {
        title: 'Ampliar una descripción de producto a una cadena completa de recursos', summary: 'Genera diseños coherentes, vistas ortográficas, imágenes de campaña, paneles de estilo y textos de lanzamiento desde un único briefing.',
        when: 'Para exploración temprana, conceptos de campaña, revisión interna o procesos que necesitan varios recursos relacionados desde una misma descripción.',
        inputs: ['Nombre corto del concepto.', 'Descripción concreta de geometría, materiales, colores, controles, contexto y restricciones.', 'Opcionalmente público, responsable, campaña y aprobación.'],
        outputs: ['Dos diseños iniciales 4:3.', 'Presentación ortográfica basada en las referencias.', 'Imagen de características, escena de uso y panel de estilo.', 'Texto para LinkedIn y texto corto de lanzamiento.'],
        steps: ['Crea una fila por concepto y escribe un briefing visual preciso.', 'El campo Designs genera dos referencias iniciales.', 'Los campos posteriores conservan geometría, colores y materiales en todas las imágenes.', 'Los campos de texto crean copias por canal; cada resultado se puede revisar o regenerar por separado.'],
        review: ['Comprueba la coherencia de geometría, materiales, colores y controles.', 'Rechaza logotipos, etiquetas, dimensiones y afirmaciones sin fundamento.', 'Revisa el realismo de la escena y los límites de longitud del texto.'],
        adapt: ['Añade público, precio objetivo, estado, responsable y diseño seleccionado.', 'Amplía a embalaje, comercio electrónico, presentaciones y más formatos sociales.', 'Agrupa las filas por estado en una vista Kanban para mover los recursos aprobados a una cola de lanzamiento.'],
        imageAlt: 'Tabla de Kition que relaciona conceptos de producto con diseños, vistas, imágenes de campaña, paneles de estilo y textos de lanzamiento',
      },
    },
  },
]

export function isScenarioDocLocale(value: string | undefined): value is ScenarioDocLocale {
  return Boolean(value && SCENARIO_DOC_LOCALES.includes(value as ScenarioDocLocale))
}

export function isScenarioSlug(value: string | undefined): value is ScenarioSlug {
  return Boolean(value && SCENARIO_SLUGS.includes(value as ScenarioSlug))
}

export function scenarioIndexPath(locale: ScenarioDocLocale): string {
  return locale === 'en' ? '/docs/scenarios' : `/${locale}/docs/scenarios`
}

export function scenarioDocPath(locale: ScenarioDocLocale, slug: ScenarioSlug): string {
  return `${scenarioIndexPath(locale)}/${slug}`
}

export function scenarioLocaleFromPath(pathname: string): ScenarioDocLocale {
  const first = pathname.split('/').filter(Boolean)[0]
  return isScenarioDocLocale(first) && first !== 'en' ? first : 'en'
}

export function isScenarioTranslationCurrent(
  revision: ScenarioRevision,
  locale: ScenarioDocLocale,
): boolean {
  if (locale === 'en') return true
  const translation = revision.translations[locale]
  return Boolean(
    translation.translationRevision
    && translation.reviewedAt
    && translation.sourceRevision === revision.sourceRevision,
  )
}

export function currentScenarioLocales(revision: ScenarioRevision): ScenarioDocLocale[] {
  return SCENARIO_DOC_LOCALES.filter((locale) => isScenarioTranslationCurrent(revision, locale))
}

export function scenarioRevision(slug?: ScenarioSlug): ScenarioRevision {
  return slug ? getScenarioDoc(slug).revision : SCENARIO_INDEX_REVISION
}

export function scenarioLocaleIsCurrent(locale: ScenarioDocLocale, slug?: ScenarioSlug): boolean {
  return isScenarioTranslationCurrent(scenarioRevision(slug), locale)
}

export function scenarioAlternatesForRevision(revision: ScenarioRevision, slug?: ScenarioSlug) {
  return [
    ...currentScenarioLocales(revision).map((locale) => ({
      hrefLang: locale,
      href: `https://kition.ai${slug ? scenarioDocPath(locale, slug) : scenarioIndexPath(locale)}`,
    })),
    { hrefLang: 'x-default', href: `https://kition.ai${slug ? scenarioDocPath('en', slug) : scenarioIndexPath('en')}` },
  ]
}

export function scenarioAlternates(slug?: ScenarioSlug) {
  return scenarioAlternatesForRevision(scenarioRevision(slug), slug)
}

export function getScenarioDoc(slug: ScenarioSlug): ScenarioDoc {
  return SCENARIO_DOCS.find((scenario) => scenario.slug === slug) as ScenarioDoc
}
