/**
 * MiniDI Cocos Extensions
 */

import { Component, Node, Prefab, instantiate } from 'cc';
import { Container } from '../Container';
import { Constructor } from '../Types';
import { Logger } from '../Logger';

declare module '../Container' {
    interface Container {
        injectComponent(component: Component): void;
        injectNode(node: Node): void;
        instantiate(prefab: Prefab, parent?: Node): Node;
        instantiateAndGet<T extends Component>(
            prefab: Prefab,
            componentType: Constructor<T>,
            parent?: Node
        ): T;
    }
}

Container.prototype.injectComponent = function(component: Component): void {
    this.injectInto(component);
};

Container.prototype.injectNode = function(node: Node): void {
    const components = node.getComponentsInChildren(Component);
    let injectedCount = 0;

    for (const component of components) {
        if (this.shouldInject(component)) {
            this.injectInto(component);
            injectedCount++;
        }
    }

    if (injectedCount > 0) {
        Logger.log(`Injected ${injectedCount} components in: ${node.name}`);
    }
};

Container.prototype.instantiate = function(prefab: Prefab, parent?: Node): Node {
    const node = instantiate(prefab);

    if (parent) {
        node.setParent(parent);
    }

    this.injectNode(node);

    return node;
};

Container.prototype.instantiateAndGet = function<T extends Component>(
    prefab: Prefab,
    componentType: Constructor<T>,
    parent?: Node
): T {
    const node = this.instantiate(prefab, parent);
    const component = node.getComponent(componentType);

    if (!component) {
        throw new Error(`[MiniDI] Component ${componentType.name} not found on prefab`);
    }

    return component;
};
