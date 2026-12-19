import {
  Globe, Server, Brain, ShieldCheck, Smartphone, Palette,
  Cloud, Container, Cpu, BarChart3, Wifi, Code2, HelpCircle
} from 'lucide-react';
import React from 'react';

const iconMap: Record<string, React.ComponentType<any>> = {
  Globe,
  Server,
  Brain,
  ShieldCheck,
  Smartphone,
  Palette,
  Cloud,
  Container,
  Cpu,
  BarChart3,
  Wifi,
  Code2,
};

export function getIconComponent(name: string): React.ComponentType<any> {
  return iconMap[name] || HelpCircle;
}
