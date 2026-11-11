/** Every subject pack the engine has, registered once. A new subject adds a line here and nothing in core. */
import { registry } from '../core/registry'
import { mathsPack } from './maths/index'

registry.register(mathsPack)

export { registry }
