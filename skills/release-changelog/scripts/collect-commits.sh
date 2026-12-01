#!/usr/bin/env bash
# 收集发布区间的提交并规范化，供 release-changelog skill 消费。
# 用法: collect-commits.sh <since> [<until>]
#   <since> 可以是 tag / commit 短哈希 / YYYY-MM-DD 日期
# 输出: 每行一条，TAB 分隔——短哈希、类型、范围、主题、关联编号(如有)
#   关联编号识别 CHG-xx / JIRA 式(ABC-123) / issue 号(#123)
set -euo pipefail

since=${1:?"用法: $0 <since-tag|commit|YYYY-MM-DD> [until=HEAD]"}
until=${2:-HEAD}

git log --no-merges --pretty=format:"COMMIT|%h|%s%n%b" "$since..$until" |
awk '
/^COMMIT\|/ {
  if (h != "") print h "\t" type "\t" scope "\t" subj "\t" ref
  split($0, a, "|"); h = a[2]; full = a[3]
  ref = ""
  if (match(full, /(#?[A-Z][A-Z0-9]+(-[0-9]+)+|#[0-9]+)/)) ref = substr(full, RSTART, RLENGTH)
  prefix = full; sub(/:.*/, "", prefix)
  type = prefix; gsub(/^[ \t]+|[ \t]+$/, "", type)
  scope = ""
  if (match(prefix, /\(([^)]*)\)/)) { scope = substr(prefix, RSTART+1, RLENGTH-2) }
  subj = full; sub(/^[^:]*:[ \t]*/, "", subj)
  next
}
{
  if (!ref && match($0, /(#?[A-Z][A-Z0-9]+(-[0-9]+)+|#[0-9]+)/)) ref = substr($0, RSTART, RLENGTH)
}
END {
  if (h != "") print h "\t" type "\t" scope "\t" subj "\t" ref
}
'
