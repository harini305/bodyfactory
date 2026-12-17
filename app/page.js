import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Floor from '@/components/Floor';
import Classes from '@/components/Classes';
import Recover from '@/components/Recover';
import Cafe from '@/components/Cafe';
import Passes from '@/components/Passes';
import Visit from '@/components/Visit';
import Motion from '@/components/Motion';
export default function Page() {
  return <><a className="skip" href="#floor">Skip to content</a><Header /><main><Hero /><Floor /><Classes /><Recover /><Cafe /><Passes /><Visit /></main><Motion /></>;
}
