import { cn } from '../../lib/utils'

export default function Card({ as: Tag = 'section', className, children, ...props }) {
  return (
    <Tag className={cn('card', className)} {...props}>
      {children}
    </Tag>
  )
}
