#include "pagestride.h"
#include <assert.h>
#include <stdlib.h>
#include <string.h>
int main(void) {
    const char *text="Item\tCount\nTea\t12";
    text="Example (PDF)";
    const uint8_t *data=(const uint8_t *) text;
    uint8_t tiny[1]={99};
    int32_t size=ps_pdf(data,strlen(text),tiny,0);
    assert(size>100);
    assert(ps_pdf(data,strlen(text),tiny,1)==-2 && tiny[0]==99);
    uint8_t *file=malloc(size);
    assert(file && ps_pdf(data,strlen(text),file,size)==size);
    free(file);
    return 0;
}
