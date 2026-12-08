// Read both schemas while Notion property labels are being translated.
const FIELD_ALIASES = {
  title: ['标题 *', '标题'],
  status: ['发布状态 *', '发布状态'],
  type: ['内容类型 *', '内容类型'],
  category: ['栏目'],
  date: ['发布日期'],
  summary: ['摘要'],
  tags: ['标签'],
  slug: ['网址别名'],
  password: ['访问密码'],
  icon: ['图标'],
  ext: ['扩展设置']
}

function fieldCandidates(key, configuredNames) {
  return [...new Set([configuredNames[key], key, ...(FIELD_ALIASES[key] || [])].filter(Boolean))]
}

export function findNotionProperty(schema, key, configuredNames = {}) {
  const properties = Object.values(schema || {})
  for (const name of fieldCandidates(key, configuredNames)) {
    const property = properties.find(item => item?.name === name)
    if (property) return property
  }
}

export function normalizeNotionProperties(raw, configuredNames = {}) {
  const properties = { ...raw }
  for (const key of Object.keys(FIELD_ALIASES)) {
    const name = fieldCandidates(key, configuredNames).find(name => Object.hasOwn(raw, name))
    if (name !== undefined) properties[key] = raw[name]
    // Do not retain a second, untranslated password or metadata field.
    for (const alias of fieldCandidates(key, configuredNames)) {
      if (alias !== key) delete properties[alias]
    }
  }

  for (const key of ['type', 'status', 'category', 'comment']) {
    properties[key] = (Array.isArray(properties[key]) ? properties[key][0] : properties[key]) || ''
  }

  const types = {
    文章: 'Post', 页面: 'Page', 公告: 'Notice', 菜单: 'Menu',
    子菜单: 'SubMenu', 站点配置: 'Config',
    [configuredNames.type_post || 'Post']: 'Post',
    [configuredNames.type_page || 'Page']: 'Page',
    [configuredNames.type_notice || 'Notice']: 'Notice',
    [configuredNames.type_menu || 'Menu']: 'Menu',
    [configuredNames.type_sub_menu || 'SubMenu']: 'SubMenu',
    [configuredNames.type_member || 'Member']: 'Member',
    [configuredNames.type_event || 'Event']: 'Event'
  }
  const statuses = {
    草稿: 'Draft', 已发布: 'Published', 隐藏发布: 'Invisible',
    [configuredNames.status_publish || 'Published']: 'Published',
    [configuredNames.status_invisible || 'Invisible']: 'Invisible'
  }
  if (Object.hasOwn(types, properties.type)) properties.type = types[properties.type]
  if (Object.hasOwn(statuses, properties.status)) properties.status = statuses[properties.status]
  return properties
}
