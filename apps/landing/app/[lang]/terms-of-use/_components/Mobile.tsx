"use client";

import { useState } from "react";
import { ChevronDown, FileText } from "lucide-react";

import { pressable } from "@nargold/uikit";

import { terms } from "./constants";

const Mobile = () => {
  const [activeItem, setActiveItem] = useState(terms[0]);
  return (
    <div className="w-full px-4 pt-24 pb-6">
      <div className="w-full text-base font-bold text-foreground">قوانین و مقررات</div>
      <div className="mt-6 w-full">
        {terms.map((item) => (
          <div
            key={item.id}
            className="mb-2 w-full"
            {...pressable(() => {
              setActiveItem(item);
            })}
          >
            <div className="flex w-full items-center justify-between rounded-xl bg-muted p-3">
              <div className="flex items-center gap-x-2">
                <FileText
                  className={`h-6 w-6 ${item.id === activeItem.id ? "text-foreground" : "text-muted-foreground"}`}
                />
                <div
                  className={`text-sm font-medium ${item.id === activeItem.id ? "text-foreground" : "text-muted-foreground"}`}
                >
                  {item.title}
                </div>
              </div>
              <ChevronDown
                className={`h-4 w-4 text-muted-foreground transition-transform duration-300 ${item.id === activeItem.id ? "rotate-180" : "rotate-0"}`}
              />
            </div>
            <div
              className={`w-full transition-all duration-300 ${item.id === activeItem.id ? "max-h-[10000px]" : "max-h-0"} overflow-y-hidden`}
            >
              <div className="w-full pt-2">
                {activeItem.contents.map((item) => (
                  <div key={item.id} className="mb-2 w-full">
                    <div className="flex w-full items-start gap-x-2">
                      <div className="h-1.5 w-1.5 translate-y-2 rounded-full bg-foreground/80" />
                      <p className="flex-1 text-sm font-normal text-foreground">{item.text}</p>
                    </div>
                    {item.subitems != null && (
                      <div className="w-full pt-2 pr-10">
                        {item.subitems.map((subitem, subIndex) => (
                          <div key={subIndex} className="mb-2 flex w-full items-start gap-x-2">
                            <div className="h-1.5 w-1.5 translate-y-2 rounded-full border border-foreground/80" />
                            <p className="flex-1 text-sm font-normal text-foreground">{subitem}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Mobile;
